# Final Report — Professional Refactor

Branch: `refactor/professional-structure`. Product behavior preserved; routes and
UI copy unchanged.

## Verification

Fresh-clone simulation (`rm -rf node_modules .next && npm ci`):

| Gate | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | ✅ |
| Lint | `npm run lint` | ✅ |
| Format | `npm run format:check` | ✅ |
| Tests | `npm run test` | ✅ 10 files / 42 tests |
| Dead code | `npm run knip` | ✅ |
| Build | `npm run build` | ✅ |

Route table (before → after): identical set —
`/`, `/_not-found`, `/admin`, `/agenda`, `/apple-icon.png`, `/dashboard`,
`/icon.png`, `/login`, plus middleware. First Load JS did not grow
(admin 207 kB → 197 kB; agenda 205 → 196; dashboard 202 → 195; login 192 → 192).

Smoke test (`npm run start`, HTTP level, unauthenticated):
`/` → 307 `/dashboard`; `/dashboard` → 307 `/login`; `/login` → 200 with
`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and
`Permissions-Policy` present. An interactive browser pass (clicking through every
screen) was **not** performed in this environment.

## Before / after

**Before**

```
app/{page,layout,loading,login,dashboard,agenda,admin,actions/*,admin/actions/*}
components/{ui,agenda,dashboard,admin,guest} + loose files
lib/{supabase,planning,agenda-schedule,guest-data,auth,session,constants,types,validations,utils}
supabase/{schema.sql,seed.sql,migrations/0002..0004}
img/ (5 assets)  + reference PDF/.numbers/MD at root
```

**After**

```
src/app/{layout,globals,icon,apple-icon,not-found,global-error}
src/app/(auth)/login
src/app/(app)/{layout,error,loading,dashboard,agenda,admin}
src/features/{auth,planning,agenda,dashboard,companies,leaders,events,scripture,admin,guest}/
src/components/{ui,layout,shared}/
src/lib/{supabase,env,utils,constants,action-result}
src/middleware.ts
docs/{architecture.md,database.md,decisions/0001..0005,reference/,internal/,refactor/}
public/images/brand/
.github/workflows/{ci,backup,keep-alive}.yml + pull_request_template.md
```

## Counts

| Metric | Before | After |
|---|---|---|
| Tracked files | 99 | 135 |
| LOC (`ts/tsx/css/sql`) | 9,794 | 10,373 |
| Route URLs | 8 | 8 (unchanged) |
| Tests | 0 | 42 across 10 files |

The tracked-file increase is docs (audit, plan, architecture, database, ADRs),
config (prettier/editorconfig/knip/vitest/ci) and the split schemas/tests.

## Dependencies

**Removed (unused):** `@radix-ui/react-accordion`, `@radix-ui/react-separator`,
`@radix-ui/react-switch`.

**Added — production:** `server-only` (guards the service-role admin client).
**Added — dev:** `prettier`, `prettier-plugin-tailwindcss`,
`eslint-plugin-simple-import-sort`, `eslint-plugin-unused-imports`,
`@eslint/eslintrc`, `vitest`, `@vitest/coverage-v8`, `knip`,
`postcss-load-config`.

## Completed

- Phases 0–8 executed; every step committed with Conventional Commits and passing gates.
- Feature-based `src/` structure with `(auth)`/`(app)` route groups, shared shell
  layout and `error`/`global-error`/`not-found` boundaries.
- Tooling: Prettier, strict ESLint (import sort, no-console, no-explicit-any,
  consistent type imports), stricter TypeScript (`noUncheckedIndexedAccess`),
  Vitest, knip, CI, PR template.
- Shared `FormState`, per-feature Zod schemas, env validation, security headers,
  per-route metadata, brand assets under `public/`.
- Docs: README, architecture, database, 5 ADRs, AGENTS.md; database proposals.

## Findings still open

1. **RLS is a backstop only** — `companies`, `company_consultants`, `events` and
   `activity_plans` have RLS enabled with no policies; the app relies on the
   service role. Intentional, documented.
2. **No generated `Database` types** — `npm run db:types` exists; the owner must
   run it once, then the Supabase clients can be annotated.
3. **`schema.sql` vs migrations** — no `0001` baseline; see
   `docs/refactor/DB_PROPOSALS.md`.
4. **Middleware bundle** grew 98 kB → 111 kB because `lib/env.ts` (zod) is
   imported for the session secret. Page bundles are unchanged.
5. **Component/Testing-Library tests** were not added (action + unit tests cover
   the critical logic).
6. **`lib/types.ts`** is still shared; page-local view types are imported from
   route files rather than moved into `features/*/types.ts`.

## Needs owner decision

- Keep `FSY_Compass_Interview_Prep.md` under `docs/internal/` or remove it from the repo?
- Adopt the Supabase CLI baseline-migration workflow and decide the fate of `schema.sql`?
- Should reference PDFs be versioned (currently git-ignored)?
- Delete the archived unused assets (`logo-letters.webp`, `mini-temple-logo.jpg`) or keep them?
