# Instructions: fix backup + prepare Compass FSY repo for hosting (Agent tasks)

> These are the tasks for you (the coding agent) to execute directly in this repository.
> Stop and ask the human for confirmation whenever a task needs a secret value, an
> external account, or a dashboard click you cannot perform yourself — don't guess
> credentials or skip the step silently.

Project context: Next.js 15 + Supabase (Postgres) + Vercel. Event with 100+ volunteers
and 600+ visitors, low/zero budget, peaks of ~120 simultaneous users during
training days and event days, weeks of inactivity in between those peaks.

---

## A1. Diagnose and fix the automatic backup (current error: exit code 1)

Most likely cause: `.github/workflows/backup.yml` runs `pg_dump` from a GitHub Actions
runner, which only has **IPv4**. Supabase's **direct connection** host
(`db.<project-ref>.supabase.co:5432`) resolves to **IPv6 only** on the free plan
(unless the paid IPv4 add-on is enabled, which it is not here). If the
`SUPABASE_DB_HOST` secret currently points at that direct host, `pg_dump` fails before
it can even open the TCP connection — and that shows up as a bare "exit code 1" unless
the expanded log is inspected.

**Steps:**

1. Open `.github/workflows/backup.yml` and re-run the job manually once (after adding
   `workflow_dispatch` in A2) just to capture the full log of the step that calls
   `pg_dump` — don't rely on the collapsed "exit code 1" summary; the expanded log
   should show something like `could not translate host name` or
   `Network is unreachable`, which confirms the IPv6 diagnosis.
2. If confirmed, switch the connection string used for the dump to the **Supavisor
   pooler in session mode** (port 5432), which supports IPv4 even on the free tier:
   - Host: `aws-0-<region>.pooler.supabase.com` (the exact region is on the Supabase
     dashboard's **Connect** panel — the human will provide this).
   - User: `postgres.<project-ref>` (in pooler mode the username **must** include the
     project ref — plain `postgres` will not work against this host).
   - Port: `5432` (session mode, compatible with `pg_dump`; do **not** use 6543/
     transaction mode here, since transaction mode doesn't support everything
     `pg_dump` needs).
3. Update the workflow to read `SUPABASE_DB_HOST` (and the username, if it's a separate
   env var) from GitHub Secrets, and add a comment in the YAML documenting the expected
   host format — the human will update the actual secret value separately.
4. Add a simple connectivity check right before the dump step, e.g.
   `pg_isready -h $SUPABASE_DB_HOST -p 5432` (or `nc -zv`), so a network failure produces
   a clear error ("could not reach host X") instead of a generic `pg_dump` failure with
   no context — this prevents the next infra issue from becoming another unexplained
   "exit code 1".
5. After the fix, trigger the workflow again manually and confirm the `.sql.gz` dump
   appears in the R2 bucket.

## A2. Add `workflow_dispatch` to the backup workflow + a manual trigger button in `/admin`

1. At the top of `.github/workflows/backup.yml`, make sure `on:` includes both the
   existing cron schedule and a manual trigger:
   ```yaml
   on:
     schedule:
       - cron: '0 3 * * *'
     workflow_dispatch: {}
   ```
2. Create a new Server Action (e.g. `app/admin/actions/trigger-backup.ts`) that:
   - Uses `requireAdmin()` (or an equivalent guard restricted to `DIRECTOR`/
     `COORDINATOR` — reuse the existing guard in `lib/auth.ts`).
   - Sends a `POST` to
     `https://api.github.com/repos/<owner>/<repo>/actions/workflows/backup.yml/dispatches`
     with body `{"ref":"main"}`, header `Authorization: Bearer <TOKEN>`, and
     `Accept: application/vnd.github+json`.
   - Reads the token from a new **server-only** env var (never `NEXT_PUBLIC_`),
     suggested name: `GITHUB_BACKUP_PAT`.
3. Add a "Run backup now" button in the `/admin` panel that calls this Server Action,
   with success/error feedback (the dispatch is asynchronous — the button won't know
   right away whether the dump finished, only that it was triggered).
4. Add a simple client-side cooldown (e.g. disable the button for 60s after clicking)
   to avoid accidental repeated clicks wasting GitHub Actions minutes.
5. Document in the README, backups section, that the token needs `actions:write` scope
   and where it's generated (this part is a manual, human-only step).

## A3. Confirm the app uses the Data API (not a direct Postgres connection) in application routes

Not required for things to work, but confirms production traffic is subject to the
Supabase-managed API pooling (generous) rather than the direct-connection cap (60):

```bash
grep -rn "DATABASE_URL\|postgres://\|new Pool\|drizzle\|prisma" lib/ app/ --include="*.ts" --include="*.tsx"
```

If nothing shows up using a raw Postgres connection string outside the backup workflow,
that confirms: only the backup uses a direct/pooler Postgres connection, and the app
itself runs entirely through `@supabase/supabase-js`. Report the result when done.

## A4. Add a "keep-alive" workflow to prevent Supabase's inactivity pause

Create `.github/workflows/keep-alive.yml`:

```yaml
name: Supabase Keep-Alive
on:
  schedule:
    - cron: '0 12 * * *'   # once a day, avoids the 7-day inactivity pause
  workflow_dispatch: {}
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: Ping Supabase (trivial SELECT via Data API)
        run: |
          curl -s -o /dev/null -w "%{http_code}" \
            "${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}/rest/v1/events?select=id&limit=1" \
            -H "apikey: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}" \
            -H "Authorization: Bearer ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}"
```

Adjust `events` to the name of a small, always-existing table in the schema (`companies`
also works). This workflow is independent of the backup one, runs separately, and is
essentially free (a few seconds of runtime, once a day).

## A5. Final checklist before reporting "done"

- [ ] `npm run build` and `npm run typecheck` pass locally with no errors.
- [ ] `.env.example` is updated with all new variables (`GITHUB_BACKUP_PAT` should
      **not** appear here with a value, only as a commented-out name — it's a secret
      used by the app on Vercel, not part of the local `.env`).
- [ ] `backup.yml` has `workflow_dispatch` and uses the pooler host (not the direct
      host).
- [ ] `keep-alive.yml` created and manually tested once (`workflow_dispatch` from the
      GitHub Actions tab).
- [ ] "Run backup now" button appears in `/admin` only for authorized roles.
- [ ] README updated with the new secrets/variables section and how each one is
      generated.
