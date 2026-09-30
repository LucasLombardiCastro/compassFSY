# Compass FSY | Campinas — Activity Planner

A web app for planning the activities of **FSY 2027 (Campinas, Brazil)**, an event
with **100+ volunteers and 600+ visitors**. Each consultant (responsable for a group of visitors 
called company), and leadership group writes the plan for the activities they own, and leadership
sees every company's progress in real time.

> Built and maintained by **Lucas Lombardi Castro**.

## Features

- **Guest mode** for portfolio visitors: one click on the login page opens a
  step-by-step animated tour and renders the whole app — dashboard, agenda and
  admin — with realistic mock data. Every write is simulated server-side, so
  nothing is ever saved.
- **Offline agenda PDF**: the agenda exports a branded, print-ready PDF
  (colors, logo and every planned activity) for use during the event without
  internet.
- Day-by-day agenda with card and compact-list views.
- Plan editor per activity: *joint* (one plan per company) or *separated* (one per consultant).
- Activities that **don't require planning** (e.g. "Jantar", "Preparar para dormir"):
  they show up on the agenda only, with no text box, and are ignored by every
  progress metric.
- Explicit save flow (unsaved / saving / success) backed by an atomic UPSERT.
- Company overview modal for leadership to audit progress.
- Admin panel: CRUD for companies, consultants, events, and leadership users.

## Roles

| Capability | Director couple | Coordinator | Assistant coordinator | Consultants |
|---|---|---|---|---|
| Companies / events / leaders | ✅ | ✅ | — | — |
| Dashboard scope | Global | Global | Own companies (read-only) | Own company |
| Write plans | Director activities | Coordinator activities | — | Consultants activities |

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui (Radix) + Lucide |
| Animation | Framer Motion + CSS keyframes |
| Data | Supabase (PostgreSQL, Auth, RLS) |
| Mutations | Server Actions + Zod |
| Sessions | jose (company JWT) + bcryptjs (password hash) |
| Hosting | Vercel + Supabase (free tier) |
| Backups | GitHub Actions + pg_dump + Cloudflare R2 |

## Why these technologies

These choices optimize for a small volunteer team shipping one polished event app
on a free tier. Each entry lists the trade-off and what was rejected.

**Next.js 15 / React 19.** One codebase for UI, server-side data reads, and
mutations (Server Actions), with little client JavaScript. Downside: an
opinionated, evolving framework and Next-specific action logic. Rejected Remix,
SvelteKit, Astro, and a Vite SPA + separate API.

**Supabase (PostgreSQL).** The domain is relational (companies → consultants,
events → plans) and needs real constraints, unique indexes, and SQL functions.
Managed Postgres with Auth and RLS at no cost, and portable via `pg_dump`.
Downside: the service-role key bypasses RLS, so authorization lives in app code;
free projects can pause. Rejected Firebase (NoSQL lock-in), Neon/PlanetScale +
custom auth, Prisma + NextAuth, self-hosted Postgres.

**Two auth paths.** Leadership uses Supabase Auth (named users, email/password).
Companies share one bcrypt-hashed password and receive a signed JWT cookie
(`jose`). Creating accounts for hundreds of consultants isn't worth it, and `jose`
works on the Edge runtime where `jsonwebtoken` doesn't. Downside: shared
passwords mean no per-person attribution or revocation. Rejected Supabase Auth for
everyone, per-consultant accounts, and OAuth.

**Server Actions + Zod.** Validation and role checks (`requireAdmin` /
`requireCompany`) sit next to each mutation, and `revalidatePath` refreshes
server views. Downside: Next-specific, less portable, and repetitive guard code.
Rejected REST handlers, tRPC, and GraphQL.

**Tailwind + shadcn/ui + Radix.** Full design control over a distinctive brand,
with accessible primitives and a design-token system. Downside: verbose JSX and
self-maintained components (shadcn copies code in; it isn't upgraded). Rejected
MUI, Chakra, Mantine, Ant Design, and Bootstrap.

**Service-role data access.** All reads/writes go through Server Components and
Actions with the service-role key; RLS stays on but locked down, so browser keys
can't touch the tables. Downside: RLS becomes a backstop, and the key must never
reach the client. Rejected writing the complex role rules as RLS policies.

**UPSERT via RPC.** `save_activity_plan` uses `INSERT ... ON CONFLICT DO UPDATE`
behind partial unique indexes, making saves idempotent and race-free. Downside:
business logic in SQL is less visible and needs migrations. Rejected
read-then-write and ORM upserts.

**Other choices.** Vercel for zero-config Next.js deploys (vs. Netlify/Cloudflare/
self-host); Framer Motion for mount/unmount animation while CSS handles ambient
motion (bundle weight is the cost); a daily `pg_dump` to R2 because the free tier
lacks PITR (24h RPO, manual restore); and `America/Sao_Paulo` (UTC-3) handled at
the boundary in `lib/utils.ts` instead of adding a timezone library.

## Getting started (For others sections)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npm run typecheck
```

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor
   (optionally `supabase/seed.sql`).
2. `openssl rand -base64 32` for the session secret.
3. Create `.env.local` (template in `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server only
SESSION_SECRET=a-long-random-string
```

> Already applied an older schema? Run
> `supabase/migrations/0002_roles_and_activity_type.sql` to migrate roles and
> `target_roles`, then `supabase/migrations/0003_event_requires_planning.sql` to
> add the `requires_planning` column (existing events default to `true`), and
> finally `supabase/migrations/0004_agenda_diaria_fsy_2027.sql` to replace the
> events with the official day-by-day agenda.

### Leadership accounts

Create users under **Authentication → Users → Add user**; the `handle_new_user`
trigger creates a profile with the `ASSISTANT_COORDINATOR` role. Promote via SQL
or from **/admin**:

```sql
update public.profiles set role = 'DIRECTOR' where id = 'USER-UUID';
-- 'COORDINATOR' or 'ASSISTANT_COORDINATOR'
```

### Companies

Sign in as a director/coordinator, go to **/admin → Companies**, and create each
company with its password (bcrypt-hashed by the Server Action), consultants, and
assistant coordinators.

## Deployment & backups

Push to GitHub and import into **Vercel**, adding the same environment variables.

### Database backups

The `.github/workflows/backup.yml` workflow dumps the database daily at 03:00 to
Cloudflare R2 and a GitHub artifact. It can also be triggered manually — from the
**Actions** tab, or via the **"Executar backup agora"** button in `/admin`.

GitHub-hosted runners are IPv4-only, while Supabase's direct connection host
(`db.<project-ref>.supabase.co`) is IPv6-only on the free plan. The dump therefore
goes through the **Supavisor pooler in session mode**, which is IPv4-reachable:

```env
SUPABASE_DB_HOST=aws-0-<region>.pooler.supabase.com  # region from Dashboard > Connect
SUPABASE_DB_USER=postgres.<project-ref>              # the project ref is required
SUPABASE_DB_PASSWORD=<database password>
```

The workflow runs a `pg_isready` connectivity check before `pg_dump`, so a network
problem fails with "could not reach host X" instead of a generic exit code 1.

Set these repository secrets:

| Secret | Purpose | How to obtain |
|---|---|---|
| `SUPABASE_DB_HOST` | Pooler host (`aws-0-<region>.pooler.supabase.com`) | Supabase Dashboard → **Connect** → Session pooler |
| `SUPABASE_DB_USER` | `postgres.<project-ref>` | Same Connect panel |
| `SUPABASE_DB_PASSWORD` | Database password | Supabase Dashboard → Settings → Database |
| `R2_ENDPOINT_URL` | R2 S3 endpoint | Cloudflare R2 → bucket settings |
| `R2_ACCESS_KEY_ID` | R2 access key | Cloudflare R2 → Manage R2 API Tokens |
| `R2_SECRET_ACCESS_KEY` | R2 secret key | Same |
| `R2_BUCKET` | R2 bucket name | Cloudflare R2 |
| `NEXT_PUBLIC_SUPABASE_URL` | Keep-alive ping | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Keep-alive ping | Same |

To restore, decompress the `.sql.gz` and run it in the Supabase SQL Editor.

### "Run backup now" button

The button in `/admin` calls a Server Action that dispatches `backup.yml` through
the GitHub API. It needs two **server-only** environment variables on Vercel (never
`NEXT_PUBLIC_`):

| Variable | Value |
|---|---|
| `GITHUB_BACKUP_PAT` | Fine-grained PAT with **`actions:write`** on this repo — generate at GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens |
| `GITHUB_BACKUP_REPO` | `OWNER/REPO`, e.g. `LucasLombardiCastro/FSY_AgendaPlanning` |

The dispatch is asynchronous: the button confirms the workflow was *triggered*, not
that the dump finished. A 60-second client-side cooldown prevents accidental
repeated dispatches.

### Keep-alive

`.github/workflows/keep-alive.yml` runs a trivial `SELECT` against `events` once a
day via the Data API, preventing Supabase's free-tier 7-day inactivity pause. It is
independent of the backup workflow and can also be triggered manually from the
**Actions** tab.

## Architecture

```
Browser ──httpOnly company JWT + Supabase Auth cookies──► middleware.ts
  │  refreshes the Supabase session, verifies the company JWT, guards routes
  ▼
Server Components ──► service-role client ──► PostgreSQL
Server Actions ──► Zod ──► role check ──► RPC / table writes ──► revalidatePath
```

`lib/auth.ts` resolves a session to `COMPANY` or `PROFILE` and exposes
`requireAdmin()` / `requireCompany()`. `lib/session.ts` stays edge-safe for the
middleware. Five tables (`profiles`, `companies`, `company_consultants`,
`events`, `activity_plans`) are defined in `supabase/schema.sql`; a `CHECK`
constraint ensures each plan belongs to either a company or a profile, letting
leadership keep individual plans in the same table.

## Project structure

```
app/            login/ dashboard/ agenda/ admin/ + actions/ (server actions)
components/     ui/ (shadcn) + agenda/ dashboard/ admin/
lib/            supabase/ clients, auth.ts, session.ts, planning.ts, validations.ts, utils.ts
supabase/       schema.sql, seed.sql, migrations/
.github/        workflows/backup.yml, workflows/keep-alive.yml
```

## Known trade-offs

- Shared company passwords trade accountability for simplicity.
- The 24-hour backup window suits planning text only.
- Service-role-only access leaves RLS as a backstop rather than the main guard.
- Server Actions are Next.js-specific; extract shared services before adding a mobile client.

Made with care for **Compass FSY | Campinas 2027**.