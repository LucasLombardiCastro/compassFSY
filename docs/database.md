# Database

Supabase (PostgreSQL). The application never talks to Postgres directly; every
read/write goes through the Supabase Data API using the **service-role key** from
server code. RLS is enabled as a backstop but has no policies for the data tables,
so the browser keys cannot touch them.

## Files

| File | Role |
|---|---|
| `supabase/schema.sql` | Aggregate schema: tables, functions, indexes and RLS. Intended to be run once on a fresh project. |
| `supabase/seed.sql` | Development seed: sample companies/consultants and the full FSY agenda. Optional. |
| `supabase/migrations/0002_roles_and_activity_type.sql` | Incremental: role rename (`STAFF`→`DIRECTOR`, `COMPANY`→`CONSULTANTS`), updated `save_activity_plan`. |
| `supabase/migrations/0003_event_requires_planning.sql` | Incremental: adds `events.requires_planning`. |
| `supabase/migrations/0004_agenda_diaria_fsy_2027.sql` | Data migration: replaces all events with the official agenda. |
| `supabase/migrations/20261026120000_consultants_and_dress_code.sql` | Adds structured consultant fields/codes and the per-day `event_day_settings` (dress code). |

> There is **no `0001` migration**; the base schema exists only in `schema.sql`.
> See `docs/refactor/DB_PROPOSALS.md` for the recommended path forward.

The same official agenda also lives in `src/features/agenda/schedule.ts` (documented
single source for guest mode) and in `0004`/`seed.sql`. Treat drift as a real risk.

## Tables

| Table | Purpose | Key columns |
|---|---|---|
| `profiles` | Leadership users, 1:1 with `auth.users` | `id` (PK, FK auth.users), `full_name`, `role`, `created_at` |
| `companies` | Companies (groups of youth) | `id` (PK), `name` (unique), `password_hash`, `scripture`, `assistant_coordinator_male_id`, `assistant_coordinator_female_id` (FK profiles) |
| `company_consultants` | Consultant profiles (name, age, sex) and optional company assignment | `id` (PK), `company_id` (FK companies, nullable), `code`, `first_name`, `last_name`, `age`, `sex`, `consultant_name` |
| `events` | Agenda activities | `id` (PK), `title`, `start_time`, `end_time`, `location`, `color_code`, `target_roles text[]`, `is_separated`, `requires_planning` |
| `event_day_settings` | Per-day agenda settings (dress code) | `date` (PK), `dress_code`, `updated_at` |
| `activity_plans` | Per-activity planning text | `id` (PK), `event_id` (FK events), `company_id` (FK companies, nullable), `profile_id` (FK profiles, nullable), `consultant_index`, `planning_text`, `is_completed` |

### Relationships

```
auth.users 1─1 profiles
companies 1─* company_consultants
companies *─1 profiles            (assistant_coordinator_male_id / _female_id)
events    1─* activity_plans
companies 1─* activity_plans      (company plans)
profiles  1─* activity_plans      (individual leadership plans)
```

`activity_plans` is polymorphic: a row belongs to **either** a company
(`company_id`, `consultant_index >= 0`) **or** a profile (`profile_id`,
`consultant_index = 0`), enforced by:

```sql
constraint activity_plans_owner_check check (
  (company_id is not null and profile_id is null) or
  (company_id is null and profile_id is not null)
)
```

Partial unique indexes keep plans idempotent:

- `activity_plans_company_uk` on `(event_id, company_id, consultant_index)`
- `activity_plans_profile_uk` on `(event_id, profile_id)`

## Roles & permissions model

| Role | Scope | Writes |
|---|---|---|
| `DIRECTOR` (Casal Diretor) | Global | Admin CRUD + own director events |
| `COORDINATOR` | Global | Admin CRUD + own coordinator events |
| `ASSISTANT_COORDINATOR` (CA) | Own companies (read-only) | Own CA events |
| Consultants (company login) | Own company | Company activity plans |
| `GUEST` | Mock dataset | None (server short-circuits every write) |

Authorization is enforced in application code (`requireAdmin`, `requireCompany`,
`getSessionUser`), not in RLS.

## Check constraints & enum-like values

| Column | Allowed values |
|---|---|
| `profiles.role` | `DIRECTOR`, `COORDINATOR`, `ASSISTANT_COORDINATOR` |
| `company_consultants.sex` | `MALE`, `FEMALE` (nullable for legacy rows) |
| `events.target_roles[]` | `CONSULTANTS`, `ASSISTANT_COORDINATOR`, `COORDINATOR`, `DIRECTOR` |
| `events.color_code` | any `text` (UI restricts to the four brand hexes) |
| `activity_plans.consultant_index` | `0` = joint, `1..N` = individual consultant |

## Functions (RPCs)

| Function | Purpose | Security |
|---|---|---|
| `handle_new_user()` | Trigger on `auth.users` insert → creates a `profiles` row, always as `ASSISTANT_COORDINATOR`. Roles from auth metadata are ignored. | `SECURITY DEFINER` |
| `save_activity_plan(...)` | Upsert a plan, refreshing `updated_at`. | `SECURITY DEFINER` |
| `toggle_activity_completed(...)` | Flip `is_completed` for an existing plan. | `SECURITY DEFINER` |

**Concurrency:** plan writes are **last-write-wins**. `save_activity_plan` upserts on
the partial unique index (`event_id, company_id, consultant_index` or
`event_id, profile_id`), overwriting `planning_text`/`is_completed` and refreshing
`updated_at`, so concurrent saves are idempotent and the last save wins. There is no
optimistic concurrency or merge; two editors of the same slot will overwrite each
other.

## Row Level Security

RLS is **enabled** on all six tables. Only one policy exists:

| Table | Policies |
|---|---|
| `profiles` | `profiles_select_own` — a signed-in leader may `select` their own row |
| `companies` | none (deny-all to anon/authenticated) |
| `company_consultants` | none |
| `event_day_settings` | none |
| `events` | none |
| `activity_plans` | none |

Because the service role bypasses RLS, the app is unaffected. This is documented
as a deliberate trade-off in the README: RLS is a backstop, not the primary guard.
Any future browser-side Data API access would need real policies.

## Seed data

`supabase/seed.sql` is **development only**: it inserts three placeholder
companies (bcrypt hash of `senha123`), two generic consultants each, and the full
FSY Campinas 2027 agenda (it deletes existing events first). Production data is
managed through `/admin`.
