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
