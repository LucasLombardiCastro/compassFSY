# Compass FSY | Campinas — Activity Planner

Web app to plan the activities of **FSY 2027 (Campinas, Brazil)** — an event with
100+ volunteers and 650+ participants. Consultants (who lead a group of youth called
a *companhia*) and leadership write the plan for the activities they own, and
leadership follows every company's progress in real time. It doubles as a portfolio
piece: anyone can explore the whole product in a safe, read-only **guest mode**.

## Features

- **Guest mode** (portfolio demo): on the login screen, click
  **"Conhecer em Modo Visitante"** to explore the app with mock data — every write
  is short-circuited server-side, so nothing is ever saved.
- Day-by-day agenda with calendar and card views, plus a branded, print-ready
  **PDF export**.
- **Plan editor** per activity: *joint* (one per company), *separated* (per
  consultant) or *no planning* (agenda only, excluded from progress metrics).
- **Real-time progress dashboard** for leadership, plus a company overview modal.
- **Admin panel**: CRUD for companies, consultants, events and leaders; manual
  database backup trigger.

## Public site (SEO)

The marketing surface is intentionally small and public: `/`, `/demo`,
`/planejamento-fsy` and `/sobre`. The authenticated app (`/dashboard`,
`/agenda`, `/admin`) and `/login` are marked `noindex`. `robots.txt` and
`sitemap.xml` are generated from the canonical `NEXT_PUBLIC_SITE_URL`, and the
home page carries Organization, WebSite, WebApplication, Event and FAQ
structured data. Preview deployments receive an `X-Robots-Tag: noindex` header.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript (`strict`, `noUncheckedIndexedAccess`) |
| Styling | Tailwind CSS + shadcn/ui (Radix) + Lucide |
| Animation | Framer Motion + CSS keyframes |
| Data | Supabase (PostgreSQL, Auth, RLS) |
| Validation | Zod (client + server) |
| Sessions | Supabase Auth (leadership) + `jose` JWT (company/guest) + `bcryptjs` |
| Quality | ESLint, Prettier, Vitest, knip, GitHub Actions |

## Prerequisites

- Node.js `24` (see `.nvmrc`) and npm `11`.
- A Supabase project (free tier is enough).

## Quick start

```bash
nvm use                       # or install Node 24
npm ci
cp .env.example .env.local    # then fill in the values below
npm run dev                   # http://localhost:3000
```

### Database

Run `supabase/schema.sql` once in the Supabase SQL editor, then optionally
`supabase/seed.sql` for development data. The app never talks to Postgres directly —
all reads and writes go through the Supabase Data API from server code. See
[docs/database.md](docs/database.md) and
[docs/refactor/DB_PROPOSALS.md](docs/refactor/DB_PROPOSALS.md) for the model and the
proposed migration workflow.

### Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical public origin used by metadata, `robots.txt` and `sitemap.xml` (`https://www.fsycompass.com.br`) |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Service-role key (bypasses RLS; never exposed) |
| `SESSION_SECRET` | server | Signs company/guest JWTs (32+ random bytes) |
| `GITHUB_BACKUP_PAT` | server | Fine-grained PAT with `actions:write` (manual backup) |
| `GITHUB_BACKUP_REPO` | server | `OWNER/REPO` for the backup workflow |
| `SUPABASE_PROJECT_ID` | CLI | Used only by `npm run db:types` |

## Scripts

| Script | Description |
|---|---|
| `npm run dev` / `build` / `start` | Dev server / production build / serve build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run test` / `test:watch` | Vitest |
| `npm run knip` | Unused files/exports/dependencies |
| `npm run db:types` | Regenerate `src/types/database.ts` from Supabase |

## Project structure

```
src/
├── app/                 # routing only (login, dashboard, agenda, admin)
├── features/            # one folder per domain: actions, schemas, components, logic
├── components/          # ui (shadcn), layout (shell/header), shared (brand/visual)
├── lib/                 # supabase clients, env, utils, constants, types
├── types/               # generated Supabase types (db:types)
└── middleware.ts        # session refresh + route guard
```

Layering, request flow and how to add a feature:
[`ARCHITECTURE.md`](ARCHITECTURE.md).

## Testing & quality gate

```bash
npm run test          # unit + action tests (Vitest)
npm run test:watch
```

The suite is deterministic (`TZ=America/Sao_Paulo`) and covers domain logic
(planning, schedule, schemas, utils) and server-action authorization branches. The
full definition of done is the six-command gate, run locally and in CI:

```bash
npm run typecheck && npm run lint && npm run format:check && npm run test && npm run knip && npm run build
```

## Deployment & backups

Push to GitHub and import into Vercel with the same environment variables. The
`.github/workflows/backup.yml` workflow dumps the database daily to Cloudflare R2
(or a 7-day workflow artifact) and can be triggered from `/admin`.
`.github/workflows/keep-alive.yml` prevents the Supabase free-tier inactivity pause.

Configure the workflows under **Settings → Secrets and variables → Actions**:

| Name | Type | Value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Variable | `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Variable | Project anon key |
| `SUPABASE_DB_HOST` | Secret | **Session pooler** host from Dashboard → Connect (`aws-0-<region>.pooler.supabase.com`). Do **not** use `db.<project-ref>.supabase.co`: it is IPv6-only and unreachable from GitHub runners. |
| `SUPABASE_DB_USER` | Secret | `postgres.<project-ref>` |
| `SUPABASE_DB_PASSWORD` | Secret | Database password |
| `R2_BUCKET` | Secret | Optional: Cloudflare R2 bucket name (otherwise only the 7-day artifact is kept) |
| `R2_ENDPOINT_URL` | Secret | Optional: `https://<account-id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | Secret | Optional: R2 access key |
| `R2_SECRET_ACCESS_KEY` | Secret | Optional: R2 secret key |

## Security notes

- Data access uses the service-role client from `server-only` code; the key never
  reaches the browser and only `NEXT_PUBLIC_*` values are exposed.
- Authorization is enforced in application guards (not RLS); ownership is derived
  from the session, never from client-supplied IDs. See ADR 0003 and
  [`ARCHITECTURE.md`](ARCHITECTURE.md).
- Guest sessions are structurally read-only (ADR 0004).
- Security headers (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`,
  `X-Content-Type-Options`) are set in `next.config.mjs`.

## Contributing

1. Work on a branch (`feat/…`, `fix/…`, `refactor/…`); never commit to `main`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/).
3. Run the full quality gate before opening a PR.
4. Fill in the pull request template.

See [`AGENTS.md`](AGENTS.md) for the conventions automated agents must follow and
[`PLAN.md`](PLAN.md) for the roadmap.

## License

No license file is present yet.
