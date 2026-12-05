# Architecture

Compass FSY is a Next.js 15 (App Router) + React 19 + TypeScript app that
coordinates activity planning for FSY Campinas 2027. It uses a feature-based
structure under `src/`, thin `app/` routes, Server Actions for mutations and
Supabase as the data store. The data model lives in
[`docs/database.md`](docs/database.md); decisions live in
[`docs/decisions/`](docs/decisions/).

## System context

```mermaid
flowchart LR
    User[Leadership / Company / Guest] --> Browser
    Browser --> Next["Next.js 15 (App Router)"]
    Next -->|server components + server actions| Supabase[(Supabase<br/>Postgres + Auth)]
    Next -->|deploy| Vercel
    Next -->|manual pg_dump| Backup[(Private backup destination)]
```

The browser never talks to Supabase directly. All reads and writes go through
server code using the `server-only` service-role client; authorization is enforced
in application guards (ADR 0003).

## Layers

```text
src/
├── app/                     # routing only: pages, layouts, error boundaries
│   ├── (auth)/login/
│   ├── (app)/               # shared shell: dashboard, agenda, admin
│   ├── privacidade/         # public privacy policy
│   └── api/health/          # uptime endpoint
├── features/<domain>/       # actions.ts, schemas.ts, components/, domain logic
│   ├── auth/                # sessions, login and guards
│   ├── planning/            # plan editor and progress rules
│   ├── agenda/              # agenda, schedule, dress code, PDF export, handbook
│   ├── dashboard/           # leadership and company dashboards
│   ├── companies/           # company CRUD
│   ├── consultants/         # consultant profiles and assignment
│   ├── leaders/             # leadership CRUD and role hierarchy
│   ├── events/              # event CRUD
│   ├── scripture/           # per-company scripture display
│   ├── admin/               # admin panel shell
│   ├── marketing/           # landing page, public shell and content
│   └── guest/               # guest mock data and UI
├── components/
│   ├── ui/                  # shadcn primitives
│   ├── layout/              # app shell and header
│   └── shared/              # logos, progress ring, countdown
├── lib/                     # Supabase clients, env, utils, constants, types
└── middleware.ts            # session refresh + route guard
```

A page is a server component that resolves the session, reads data (or guest mock
rows) and renders feature components. Client components are pushed as low in the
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
    M->>M: refresh Supabase Auth + route guard
    M->>P: render server component
    P->>S: read data (service-role) or guest mock rows
    P->>C: render
    C->>A: submit form (server action)
    A->>A: guest short-circuit → guard → Zod
    A->>S: write
    A->>A: revalidatePath(...)
    A->>C: return FormState
```

## Import layering (acyclic)

- `app` may import from `features`, `components` and `lib`.
- `features/x` may import from `components/*`, `lib`, `types` and its own files.
  Cross-feature use goes through public files (`actions.ts`, `schemas.ts`,
  `types.ts`); never reach into another feature's components.
- `components/ui` imports nothing from `features` or `app`.
- `lib` imports nothing from `features`, `components` or `app`.

## Sessions

1. **Leadership** — Supabase Auth. `getSessionUser()` resolves the `profiles` row
   and fails closed when the profile is missing or has an invalid role.
2. **Company** — a shared bcrypt password; the server signs a short-lived JWT
   (`issuer`/`audience`) stored in an HttpOnly cookie.
3. **Guest** — a signed `GUEST` cookie. Pages render in-memory mock rows and every
   write short-circuits.

Guards: `requireAdmin()` (DIRECTOR/COORDINATOR), `requireCompany()` and
`getSessionUser()`. Only a DIRECTOR can create/edit another DIRECTOR or
COORDINATOR; a COORDINATOR can manage assistant coordinators.

## Data model

See [`docs/database.md`](docs/database.md) for columns, constraints and RPCs.

```mermaid
erDiagram
    PROFILES ||--o{ ACTIVITY_PLANS : "profile_id"
    COMPANIES ||--o{ ACTIVITY_PLANS : "company_id"
    COMPANIES ||--o{ COMPANY_CONSULTANTS : "company_id"
    EVENTS ||--o{ ACTIVITY_PLANS : "event_id"
    PROFILES ||--o{ COMPANIES : "assistant coordinator"

    PROFILES { uuid id PK; text full_name; text role }
    COMPANIES { uuid id PK; text name; text password_hash; text scripture }
    COMPANY_CONSULTANTS { uuid id PK; uuid company_id; text consultant_name }
    EVENTS { uuid id PK; text title; timestamptz start_time; text[] target_roles }
    ACTIVITY_PLANS { uuid id PK; uuid event_id; uuid company_id; uuid profile_id; int consultant_index; text planning_text; bool is_completed }
```

`activity_plans` is polymorphic: a row belongs to either a company
(`company_id`, `consultant_index >= 0`) or a profile (`profile_id`,
`consultant_index = 0`), enforced by a check constraint and partial unique
indexes.

## Guest mode

`features/guest/guest-data.ts` returns synthetic rows shaped like the database.
Pages branch on the session and feed those rows to the same transforms as real
data. Every write action checks the guest session first and returns without
touching the database (ADR 0004).

## Server Actions

All mutations live in `features/<domain>/actions.ts` and follow:

1. guest short-circuit;
2. auth/role guard;
3. Zod validation;
4. server-side write with ownership from the session;
5. `revalidatePath`;
6. `FormState`.

Keep them as plain `export async function` declarations; do not wrap them in
higher-order functions because Next.js `useActionState` expects the exported
action itself.

## Handbook

Activity instructions are generated from the team manual and checked by a
deterministic fidelity gate (`docs/handbook-fidelity.md`, ADR 0007). The manual PDF
is not committed; the generated content and hash manifest are.

## Operations

- **CI** (`.github/workflows/ci.yml`) runs typecheck, lint, format, test, knip and
  build.
- **Keep-alive** (`.github/workflows/keep-alive.yml`) pings Supabase daily.
- **Backups** are manual while no private destination is configured; see
  [`docs/operations/backup-restore.md`](docs/operations/backup-restore.md).
