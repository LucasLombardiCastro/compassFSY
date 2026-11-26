# Architecture

Compass FSY is a Next.js 15 (App Router) + React 19 web app that coordinates
activity planning for FSY 2027 (Campinas, Brazil). It is a **feature-based** codebase
under `src/` with thin `app/` routes, Server Actions for mutations, and Supabase as
the data store. This document is the system map; the data model lives in
[`docs/database.md`](docs/database.md) and the decisions in
[`docs/decisions/`](docs/decisions/).

## System context

```mermaid
flowchart LR
    User[Leadership / Company / Guest] --> Browser
    Browser --> Next["Next.js 15 (App Router)"]
    Next -->|server actions + server components| Supabase[(Supabase<br/>Postgres + Auth)]
    Next -->|daily pg_dump| Actions[GitHub Actions]
    Actions -->|backup.sql.gz| R2[Cloudflare R2]
    Next -->|deploy| Vercel
```

The browser never talks to Supabase directly: there is no browser-side Supabase
client. All reads/writes go through server code using the `server-only`
service-role client, with authorization enforced in application guards (ADR 0003).

## Layers and folders

```
src/
├── app/                     # routing only: thin pages, layouts, error boundaries
│   ├── (auth)/login/        # leadership + company + guest login
│   ├── (app)/               # shared shell: dashboard, agenda, admin
│   ├── layout.tsx, globals.css, page.tsx (redirect), error/not-found/loading
├── features/<domain>/       # actions.ts, schemas.ts, components/, domain logic
│   ├── auth/                # sessions, login, requireAdmin/requireCompany, authedAction
│   ├── planning/            # plan editor + planning domain logic (buildCompanyPlanGroups)
│   ├── agenda/              # agenda views, schedule, dress code, PDF export
│   ├── dashboard/           # leadership & company progress dashboards
│   ├── companies/           # company CRUD + scripture
│   ├── consultants/         # consultant profiles + assignment tool
│   ├── leaders/             # leadership (profiles) CRUD
│   ├── events/              # event (agenda activity) CRUD
│   ├── admin/               # admin panel shell + database backup trigger
│   └── guest/               # guest-mode mock data + welcome/banner UI
├── components/
│   ├── ui/                  # vendored shadcn primitives (no business logic)
│   ├── layout/              # app-shell, app-header, theme toggle
│   └── shared/              # brand logos, progress ring, countdown, refresh
├── lib/                     # cross-cutting: supabase clients, env, utils, constants, types
├── types/                   # generated Supabase types (npm run db:types) — not yet committed
└── middleware.ts            # session refresh + route guard (redirects)
```

A page is a server component that resolves the session, reads data (or guest mock
rows), and renders feature components. Client components are pushed as low in the
tree as possible.

## Request flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant M as middleware.ts
    participant P as app/…/page.tsx
    participant C as features/*/components
    participant A as features/*/actions.ts
    participant S as lib/supabase/* → Postgres

    B->>M: request
    M->>M: refresh Supabase session + route guard (redirect to /login)
    M->>P: render server component
    P->>S: read data (service-role client) or guest mock rows
    P->>C: render feature components
    C->>A: submit form (server action)
    A->>A: authedAction: guest short-circuit → role guard → Zod validate
    A->>S: write
    A->>A: revalidatePath(...)
    A->>C: return FormState
```

## Import layering (acyclic)

- `app` may import from `features`, `components`, `lib`.
- `features/x` may import from `components/*`, `lib`, `types`, and its own files.
  Cross-feature use goes through the other feature's public files (`actions.ts`,
  `schemas.ts`, `types.ts`); never reach into `features/y/components`.
- `components/ui` imports nothing from `features` or `app`.
- `lib` imports nothing from `features`, `components` or `app`.

## Auth & sessions (three models)

1. **Leadership** — Supabase Auth (email/password). `getSessionUser()` resolves the
   `profiles` row (role: `DIRECTOR`/`COORDINATOR`/`ASSISTANT_COORDINATOR`). Fails
   closed: no `profiles` row ⇒ no session.
2. **Company** — a shared bcrypt-hashed password; on login the server signs a `jose`
   JWT stored in an httpOnly cookie (`features/auth/session-token.ts`).
3. **Guest** — a signed `GUEST` cookie; the whole app renders with in-memory mock
   rows and every write short-circuits.

Guards: `requireAdmin()` (DIRECTOR/COORDINATOR), `requireCompany()`, and
`getSessionUser()`. Mutations wrap themselves with
`authedAction(role, handler)` (ADR 0006), which runs the guest short-circuit and
the role guard before the handler.

## Data model (summary)

See [`docs/database.md`](docs/database.md) for columns, constraints and RPCs.

```mermaid
erDiagram
    PROFILES ||--o{ ACTIVITY_PLANS : "profile_id"
    COMPANIES ||--o{ ACTIVITY_PLANS : "company_id"
    COMPANIES ||--o{ COMPANY_CONSULTANTS : "company_id"
    EVENTS ||--o{ ACTIVITY_PLANS : "event_id"
    PROFILES ||--o{ COMPANIES : "assistant_coordinator (male/female)"

    PROFILES { uuid id PK; text full_name; text role }
    COMPANIES { uuid id PK; text name; text password_hash; text scripture }
    COMPANY_CONSULTANTS { uuid id PK; uuid company_id; text consultant_name }
    EVENTS { uuid id PK; text title; timestamptz start_time; text[] target_roles; bool is_separated; bool requires_planning }
    ACTIVITY_PLANS { uuid id PK; uuid event_id; uuid company_id; uuid profile_id; int consultant_index; text planning_text; bool is_completed }
```

`activity_plans` is **polymorphic**: a row belongs to *either* a company
(`company_id`, `consultant_index >= 0`) *or* a profile (`profile_id`,
`consultant_index = 0`), enforced by a check constraint and two partial unique
indexes that make the `save_activity_plan` upsert idempotent.

## Guest mode

`features/guest/guest-data.ts` returns in-memory rows shaped like the database
tables. Pages branch on the session and feed those rows to the same transform/UI
code as real data. `authedAction` short-circuits every write for guests, so a guest
can never mutate the database (ADR 0004).

## Server actions

All mutations follow the `authedAction` recipe (ADR 0006): guest short-circuit →
role guard → Zod validate → operate → `revalidatePath` → `FormState`. See
[`AGENTS.md`](AGENTS.md) for the exact pattern and a real example.

## Deployment & backups

- **Vercel** hosts the Next.js app; the same env vars are configured as in
  [`.env.example`](.env.example).
- **CI** (`.github/workflows/ci.yml`) runs the same six-command quality gate on
  every PR and on `main`.
- **Backups** (`.github/workflows/backup.yml`) `pg_dump` the database daily to
  Cloudflare R2 (or a 7-day workflow artifact); it can also be triggered from
  `/admin`.
- **Keep-alive** (`.github/workflows/keep-alive.yml`) pings Supabase daily to avoid
  the free-tier inactivity pause.

## Key decisions

- 0001 — feature-based structure with acyclic imports.
- 0002 — Server Actions + Zod instead of an API layer.
- 0003 — service-role data access, RLS as a backstop only.
- 0004 — guest mode is structural (signed `GUEST` cookie).
- 0005 — testing strategy: behaviour over implementation.
- 0006 — shared `authedAction` wrapper for server actions.

## Handbook fidelity

The activity handbook dialogs are generated from `Manual_Equipe.pdf`, which is
internal and gitignored. A committed source map
(`features/agenda/handbook/fidelity/source-map.ts`) defines the exact PDF range
for every activity. `generated-content.ts` is produced from that map, and
`fidelity-manifest.json` stores the expected block hashes (never the manual
text). `fidelity.test.ts` fails on any wording, punctuation, ordering, list
depth, role or page-reference difference. The PDF snapshot lives in
`.handbook/` locally; CI verifies the committed hashes. See
[`docs/handbook-fidelity.md`](docs/handbook-fidelity.md) and ADR 0007.

## RAG integration points

A retrieval-augmented assistant would plug in as **read-only, session-scoped**
tooling: handbook/conceptual questions use retrieval over embedded chunks, and live
dashboard questions use a small set of vetted, typed query functions that reuse the
existing domain logic and run through the same guards as the UI. Permission metadata
is attached to chunks/metrics so filtering happens *before* the model sees content.

The full design — knowledge inventory, chunking strategy, embedding choice,
permission model, architecture proposal, and evaluation set — lives in
[`docs/rag/`](docs/rag/README.md), with the machine-readable metric catalog at
[`docs/rag/metrics-catalog.json`](docs/rag/metrics-catalog.json).
