# Database proposals (not applied)

Owner decision required. Nothing here is executed by the refactor.

## 1. Source of truth: `schema.sql` vs migrations

**Today:** `schema.sql` is the only place that creates the base tables and
functions, while `migrations/` starts at `0002` and only patches an existing
database. This is ambiguous:

- Running only `migrations/` on a fresh database fails (no `0001`).
- Running `schema.sql` then `0004` re-seeds events even if the seed was skipped.
- `0004` (a data migration) duplicates `seed.sql` and
  `src/features/agenda/schedule.ts`.

**Proposal:** adopt the Supabase CLI workflow.

1. Generate a baseline migration from the live project (owner runs it once):
   `supabase db pull` (or `supabase db dump`) → `supabase/migrations/<ts>_baseline.sql`.
2. Keep the existing `0002`–`0004` immutable; the baseline sits before/after them
   consistently (the CLI records applied migrations in
   `supabase_migrations.schema_migrations`).
3. Rename new migrations to `YYYYMMDDHHMMSS_short_description.sql`.
4. Decide whether to **delete** `schema.sql` or regenerate it via
   `supabase db dump --schema public` as a read-only convenience file. Deleting it
   removes the drift risk; keeping it requires a documented regeneration step.
5. Move the official agenda to a single generated source: keep
   `src/features/agenda/schedule.ts` as the source and generate the SQL from it
   (a small script), or accept the duplication with a test that compares the three
   sources.

## 2. RLS posture

**Today:** RLS is on, but only `profiles_select_own` exists; all data tables deny
by default and the app relies on the service role.

**Proposal:** keep the service-role-only posture for now (it is simple and safe),
but document it explicitly and add a regression test/check so no browser-side
Data API call is ever introduced. If browser access is added later, write real
policies for `events`, `companies`, `company_consultants` and `activity_plans`.

## 3. Generated types

Add a typed `Database` so Supabase clients are strongly typed.

- Script added: `npm run db:types` (see `package.json`).
- The owner must run it once with `SUPABASE_PROJECT_ID` and credentials set; it
  writes `src/types/database.ts`.
- After that, annotate `createAdminClient` / `createSupabaseServerClient` with
  `createClient<Database>(...)`.

The refactor intentionally does **not** ship a placeholder `Database` type (a fake
would be worse than none); typing is deferred until the file can be generated.

## 4. Functions hardening

`save_activity_plan` / `toggle_activity_completed` are `SECURITY DEFINER` and are
callable by any role that can reach the Data API. They are only invoked with the
service role today. Consider `revoke execute ... from anon, authenticated;` in a
future migration to make that explicit.

## 5. Real-time "who is typing" for plan text (not applied)

**Today:** two people on the same account (different devices) can edit different
slots of the same activity plan. The save path already shows the result on the
acting device; a manual refresh button on the planning modals pulls the other
device's saved text. There is no live feedback while someone is typing.

**Goal:** show a subtle "X está digitando…" indicator (and optionally the draft
text) inside the plan text boxes.

**Option A — Supabase Realtime Broadcast (recommended if live typing is wanted).**
Join a channel keyed by `eventId` (+ `companyId`/`profileId` + `consultant_index`),
send the draft on a throttle (~300 ms). Ephemeral: no table changes; the saved
text still goes through `save_activity_plan`. Requires:
- a new browser Supabase client (`lib/supabase/client.ts`) with the public anon
  key, which breaks the current "no browser-side Data API access" rule from
  [decision 3](../decisions/0003-supabase-access-layers.md);
- private channels and an RLS policy on `realtime.messages`, plus a way to derive
  channel authorization for COMPANY/GUEST cookies (Supabase RLS only understands
  `auth.uid()`, not our company/guest JWTs).
This is the only option with true low latency, but it is an architecture change
that needs an ADR.

**Option B — Polling drafts (simplest, serverless-safe).** Store each in-progress
draft server-side (a small `activity_plan_drafts` table, or a `draft_text` /
`draft_updated_at` pair on `activity_plans`) and have the modal poll a Server
Action or Route Handler every 2–4 s while open, showing the draft and when it was
last updated. Keeps the service-role posture; adds a table and writes.

**Option C — CRDT (Yjs + Liveblocks/PartyKit).** Real collaborative editing with
merged text. Heaviest dependency and cost; only worth it if simultaneous editing
of the *same* box becomes common.

Decision needed from the owner before any of these is implemented.

## 6. Consultants + dress code (migration created, not applied)

The admin "Consultores" page and the per-day "Roupa" field require:

- `company_consultants.code`, `first_name`, `last_name`, `age`, `sex`,
  `whatsapp`, and a nullable `company_id` (plus a unique partial index on
  `code`);
- `event_day_settings (date PK, dress_code, updated_at)` with the official
  2027 dress-code rows.

Both are shipped in
`supabase/migrations/20261026120000_consultants_and_dress_code.sql` and reflected
in `schema.sql`. They must be applied to the Supabase project before the new
screens can write to those columns. This agent does not run SQL.

## 2026-12-02 — Harden `handle_new_user()`

**Problem:** the trigger trusted `raw_user_meta_data.role`, so a public
sign-up could create a `DIRECTOR` profile.

**Proposal:** always create `ASSISTANT_COORDINATOR`; the admin action
`createLeader` explicitly upserts the requested role after creating the user.

Migration: `supabase/migrations/20261202_harden_handle_new_user.sql`.

## 2026-12-02 — Remove `company_consultants.whatsapp`

**Reason:** the field is no longer collected or displayed; reducing personal
data stored is part of the privacy cleanup.

Migration: `supabase/migrations/20261202_remove_whatsapp.sql`.

Run only after deploying the code that no longer reads the column and after a
verified manual backup.
