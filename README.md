# Compass FSY — Activity Planner for FSY Campinas 2027

[![CI](https://github.com/LucasLombardiCastro/compassFSY/actions/workflows/ci.yml/badge.svg)](https://github.com/LucasLombardiCastro/compassFSY/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D24-brightgreen)](.nvmrc)

A web app to plan the activities of **FSY Campinas 2027** (February 5–10, 2027):
100+ volunteers, 650+ participants and 40 companies. Consultants and leadership
write the plan for the activities they own, and leadership follows every
company's progress in real time. The app also includes a read-only guest demo for
portfolio visitors.

**Live site:** https://www.fsycompass.com.br  
**Guest demo:** open `/login` and choose **“Conhecer em Modo Visitante”**.

![Landing page](docs/assets/landing.jpg)
![Guest dashboard](docs/assets/guest-dashboard.jpg)

## Features

- Day-by-day agenda with calendar and card views, plus a branded, print-ready PDF
  export.
- Plan editor per activity: joint (one per company), separated (per consultant) or
  no planning (agenda only, excluded from progress metrics).
- Real-time progress dashboard for leadership, with company overview modals.
- Admin panel for companies, consultants, events and leaders.
- Read-only guest mode with in-memory mock data; every write is short-circuited
  server-side.
- Portuguese UI, responsive layout, dark/light theme and reduced-motion support.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript strict |
| Styling | Tailwind CSS + shadcn/ui (Radix) + Lucide |
| Data | Supabase (PostgreSQL + Auth) |
| Validation | Zod |
| Sessions | Supabase Auth + `jose` JWT (company/guest) + `bcryptjs` |
| Quality | ESLint, Prettier, Vitest, knip, GitHub Actions |

## Architecture

The browser never receives the Supabase service-role key. All reads and writes go
through server components and Server Actions, with authorization enforced in
application guards. Guest mode is structural: a signed cookie plus a server-side
write short-circuit.

- [Architecture](ARCHITECTURE.md)
- [Database](docs/database.md)
- [ADRs](docs/decisions/)
- [Privacy](docs/privacy.md)

## Prerequisites

- Node.js 24 (`.nvmrc`) and npm 11.
- A Supabase project.
- Optional: Ghostscript (`gs`) for handbook regeneration and the Supabase CLI for
  `npm run db:types`.

## Quick start

```bash
nvm use
npm ci
cp .env.example .env.local
# fill in the values; generate SESSION_SECRET with:
# openssl rand -base64 48
npm run dev
```

Open http://localhost:3000.

### Database

1. Create a Supabase project.
2. For a new project, run `supabase/schema.sql` in the SQL editor.
3. For an existing project, follow `supabase/README.md` and the migrations.
4. `supabase/seed.sql` is **development only** and deletes existing events. Never
   run it in production.
5. Disable public sign-ups in Supabase Auth and create leadership users manually.

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical origin used by metadata, robots and sitemap |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Service-role key; never expose to the browser |
| `SESSION_SECRET` | server | Signs company/guest JWTs (32+ random bytes) |
| `SUPABASE_PROJECT_ID` | CLI | Used only by `npm run db:types` |

Never commit `.env.local`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` / `build` / `start` | Development / production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run test` / `test:watch` / `test:coverage` | Vitest |
| `npm run knip` | Unused files, exports and dependencies |
| `npm run db:types` | Generate Supabase types (requires CLI and project id) |
| `npm run handbook:*` | Local handbook fidelity tooling (requires the private PDF) |

## Testing and quality gate

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run knip
npm run build
```

The suite is deterministic (`TZ=America/Sao_Paulo`). Critical flows are covered by
unit and authorization tests; see `docs/qa/smoke-checklist.md` for the manual
checklist.

## Deployment

1. Import the repository into Vercel; use Node 24 and the same environment
   variables as local/production.
2. Configure the canonical `www` domain and redirect the apex.
3. Configure Supabase Auth (disable sign-ups, email confirmation, password
   policy), RLS and database backups.
4. Automatic backups are paused. Follow
   [`docs/operations/backup-restore.md`](docs/operations/backup-restore.md) for the
   manual procedure.
5. Monitor `/api/health` and the Vercel/Supabase logs.

## Security and privacy

- Report vulnerabilities privately: see [`SECURITY.md`](SECURITY.md).
- Privacy policy: `/privacidade` and [`docs/privacy.md`](docs/privacy.md).
- Never commit real consultant/leader data, the manual PDF, `.env` files or
  database dumps.
- Application-level rate limiting for company login is a documented residual
  risk; see `SECURITY.md`.

## Roadmap

- [ ] Playwright E2E for the critical flows.
- [ ] Generated Supabase types (`src/types/database.ts`).
- [ ] Re-enable automatic backups with a private destination.
- [ ] Optional observability (error tracking and uptime alerts).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) and
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Use Conventional Commits and run the
full quality gate before opening a PR.

## License

Code: MIT — see [`LICENSE`](LICENSE).  
Brand assets, the FSY manual and the check-in presentation are **not** covered by
the MIT license; see [`NOTICE`](NOTICE).

## Author

Lucas Lombardi Castro — [GitHub](https://github.com/LucasLombardiCastro) ·
[LinkedIn](https://www.linkedin.com/in/lucaslombardicastro/)

## Disclaimer

Independent volunteer project. Not an official website of The Church of Jesus
Christ of Latter-day Saints or FSY. For official information and registration,
use the official event channels.
