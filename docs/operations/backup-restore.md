# Backup and restore (manual)

Automatic database backups are intentionally paused while the project is being
prepared for its public release. The previous workflow uploaded a full database
dump as a GitHub Actions artifact, which would make private data downloadable
from a public repository.

Until a private backup destination is configured, backups are manual.

## Requirements

- PostgreSQL client tools (`pg_dump`, `psql`) at the same major version as the
  Supabase database, or newer.
- The Supabase **Session pooler** connection details:
  - host: `aws-0-<region>.pooler.supabase.com`
  - port: `5432`
  - user: `postgres.<project-ref>`
  - database: `postgres`
  - the database password

Do not use `db.<project-ref>.supabase.co` from a local machine that only has
IPv4 connectivity.

## Create a backup

Never put a dump inside the repository. Use a private directory outside it.

```bash
mkdir -p ~/Backups/compassFSY
cd ~/Backups/compassFSY

export PGHOST='aws-0-<region>.pooler.supabase.com'
export PGPORT='5432'
export PGUSER='postgres.<project-ref>'
export PGDATABASE='postgres'
export PGSSLMODE='require'

# Read the password without writing it to shell history.
read -s "PGPASSWORD?Database password: "
export PGPASSWORD

psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" \
  -c "select current_database(), current_user;"

STAMP=$(date +%Y-%m-%d-%H%M)
pg_dump \
  --no-owner \
  --no-privileges \
  --format=plain \
  --schema=public \
  --file="compassfsy-${STAMP}.sql"

test -s "compassfsy-${STAMP}.sql"
gzip -9 "compassfsy-${STAMP}.sql"
gzip -t "compassfsy-${STAMP}.sql.gz"
shasum -a 256 "compassfsy-${STAMP}.sql.gz" | tee "compassfsy-${STAMP}.sha256"
```

Encrypt the archive before storing it outside your machine:

```bash
gpg -c "compassfsy-${STAMP}.sql.gz"
```

The dump covers the `public` schema (application tables, data, functions and
RLS policies). Supabase Auth users remain in the project; `auth.users` is not
part of this dump.

## Restore into a staging project

Always test a restore before making destructive schema changes.

```bash
gunzip -c compassfsy-YYYY-MM-DD-HHMM.sql.gz | \
  psql -h <staging-host> -p 5432 -U <staging-user> -d postgres \
    --set ON_ERROR_STOP=1
```

Verify the important tables:

```sql
select 'companies', count(*) from public.companies
union all
select 'company_consultants', count(*) from public.company_consultants
union all
select 'events', count(*) from public.events
union all
select 'activity_plans', count(*) from public.activity_plans;
```

## Rules

- Never commit `.sql`, `.sql.gz` or `.dump` files.
- Never upload an unencrypted dump to a public artifact store.
- Take a fresh backup before any `drop column`, `drop table` or destructive
  migration.
- Re-enable automatic backups only with a private destination (for example a
  private Cloudflare R2 bucket) and without a public workflow artifact.
