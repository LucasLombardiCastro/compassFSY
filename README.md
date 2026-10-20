# Compass FSY | Campinas — Activity Planner

Web app to plan the activities of **FSY 2027 (Campinas, Brazil)** — an event with
100+ volunteers and 650+ participants. Consultants (who lead a group of youth
called a *companhia*) and leadership write the plan for the activities they own,
and leadership follows every company's progress in real time.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui (Radix) + Lucide |
| Animation | Framer Motion + CSS keyframes |
| Data | Supabase (PostgreSQL, Auth, RLS) |
| Validation | Zod (client + server) |
| Sessions | `jose` (company JWT) + `bcryptjs` (password hash) |
| Quality | ESLint, Prettier, Vitest, knip, GitHub Actions |

## Prerequisites

- Node.js `24` (see `.nvmrc`)
- npm `11`
- A Supabase project (free tier is enough)

## Setup

```bash
nvm use            # or install Node 24
npm ci
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:3000
```

### Database

Run `supabase/schema.sql` once in the Supabase SQL editor, then optionally
`supabase/seed.sql` for development data. See [docs/database.md](docs/database.md)
for the model and [docs/refactor/DB_PROPOSALS.md](docs/refactor/DB_PROPOSALS.md)
for the proposed migration workflow.

### Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Service role key (bypasses RLS) |
| `SESSION_SECRET` | server | Signs company/guest JWTs (32+ random bytes) |
| `GITHUB_BACKUP_PAT` | server | Fine-grained PAT with `actions:write` (manual backup) |
| `GITHUB_BACKUP_REPO` | server | `OWNER/REPO` for the backup workflow |
| `SUPABASE_PROJECT_ID` | CLI | Used only by `npm run db:types` |

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run test` / `test:watch` | Vitest |
| `npm run knip` | Unused files/exports/dependencies |
| `npm run db:types` | Regenerate `src/types/database.ts` from Supabase |

## Project structure

```
src/
├── app/                 # routing only
│   ├── (auth)/login     # login route
│   └── (app)/           # dashboard, agenda, admin (shared shell layout)
├── features/            # one folder per domain: actions, schemas, components
│   ├── auth agenda planning dashboard
│   ├── companies leaders events scripture
│   ├── admin guest
├── components/
│   ├── ui/              # shadcn primitives (vendored, no business logic)
│   ├── layout/          # app-shell, app-header
│   └── shared/          # brand logos, progress ring, countdown
├── lib/                 # supabase clients, env, utils, constants, action-result
├── types/               # generated database types (db:types)
└── middleware.ts
```

Layering, request flow and how to add a feature: see
[docs/architecture.md](docs/architecture.md). Key decisions live in
[docs/decisions/](docs/decisions/).

## Roles

| Capability | Director couple | Coordinator | Assistant coordinator | Consultants |
|---|---|---|---|---|
| Companies / events / leaders | ✅ | ✅ | — | — |
| Dashboard scope | Global | Global | Own companies | Own company |
| Write plans | Director events | Coordinator events | Own CA events | Consultant events |

## Features

- **Guest mode** for portfolio visitors: one click opens an animated tour and
  renders the whole app with mock data; every write is short-circuited server-side.
- **Offline agenda PDF**: branded, print-ready export of the full agenda.
- Day-by-day agenda with calendar and card views.
- Plan editor per activity: *joint* (one per company), *separated* (per consultant)
  or *no planning* (agenda only, ignored by progress metrics).
- Company overview modal for leadership to audit progress.
- Admin panel: CRUD for companies, consultants, events and leaders.

## Deployment & backups

Push to GitHub and import into Vercel with the same environment variables. The
`.github/workflows/backup.yml` workflow dumps the database daily to Cloudflare R2
and can be triggered from `/admin`. `.github/workflows/keep-alive.yml` prevents the
Supabase free-tier inactivity pause.

Configure the workflows under **Settings → Secrets and variables → Actions**:

| Name | Type | Value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Variable | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Variable | Project anon key |
| `SUPABASE_DB_HOST` | Secret | **Session pooler** host from Dashboard → Connect (`aws-0-<region>.pooler.supabase.com`). Do **not** use `db.<project-ref>.supabase.co`: it is IPv6-only and unreachable from GitHub runners. |
| `SUPABASE_DB_USER` | Secret | `postgres.<project-ref>` |
| `SUPABASE_DB_PASSWORD` | Secret | Database password |
| `R2_BUCKET` | Secret | Optional: Cloudflare R2 bucket name (otherwise only the 7-day workflow artifact is kept) |
| `R2_ENDPOINT_URL` | Secret | Optional: `https://<account-id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | Secret | Optional: R2 access key |
| `R2_SECRET_ACCESS_KEY` | Secret | Optional: R2 secret key |

`keep-alive.yml` accepts the two `NEXT_PUBLIC_*` values as secrets as well, but
variables are preferred because the values are already public. Both workflows
validate their configuration and fail with an explicit message naming the missing
secret/variable or a direct (IPv6-only) database host.

## Testing

```bash
npm run test          # unit + action tests (Vitest)
npm run test:watch
```

Domain logic (planning, schedule, schemas, utils) and server-action authorization
branches are covered.

## Contributing

1. Work on a branch (`feat/…`, `fix/…`, `refactor/…`); never commit to `main`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/).
3. Run the full quality gate before opening a PR:
   `npm run typecheck && npm run lint && npm run format:check && npm run test && npm run knip && npm run build`.
4. Fill in the pull request template.

See [AGENTS.md](AGENTS.md) for the conventions automated agents must follow.
