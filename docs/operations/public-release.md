# Public release runbook

## 1. Verify the code

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run knip
npm run build
npm run test:e2e
npm audit --audit-level=high
```

## 2. Create the clean public history

Keep the old private repository as an archive. Clone a mirror and filter the
real CSV and internal documents:

```bash
git bundle create ../compassFSY-all-history.bundle --all
git clone --mirror /path/to/compassFSY compassFSY-filtered.git
cd compassFSY-filtered.git

git filter-repo --invert-paths \
  --path companhias_consultores_escrituras.csv \
  --path agent-instructions-compass-fsy.md \
  --path docs/internal/fsy-compass-interview-prep.md \
  --path docs/refactor/refactor-instructions-fsy-compass.md \
  --path public/images/brand/PD80084192_059_2027-YouthTheme-logo.indd \
  --path docs/reference/daily-activities-agenda-fsy-2027.numbers
```

Create the new GitHub repository **private** first, push the filtered history,
clone a working copy, run the quality gate, then make it public.

## 3. GitHub settings

- Default branch `main`; protect it with required PR, CI checks and conversation
  resolution.
- Enable secret scanning + push protection, Dependabot alerts, private
  vulnerability reporting and Code scanning/CodeQL. CodeQL runs only after the
  repository is public (private repos require GitHub Advanced Security).
- Add description, website, topics and social preview.
- Create release `v1.0.0` after the first successful deploy.

## 4. Deploy

- Vercel: Node 24, production/preview envs, `www` canonical domain, apex redirect.
- Supabase: disable sign-ups, email confirmation, password policy, RLS and a
  private backup destination.
- Verify `/api/health`, login, guest mode, headers and sitemap.

## 5. Initial SQL after deploy

Run in this order:

1. `supabase/migrations/20261202_harden_handle_new_user.sql`
2. After the app without WhatsApp is live and the manual backup is verified:
   `supabase/migrations/20261202_remove_whatsapp.sql`

Both are manual; never run destructive SQL without a verified backup.
