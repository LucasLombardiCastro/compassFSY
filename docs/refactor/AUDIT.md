# Phase 0 — Audit & Baseline

> Read-only audit performed before any refactor. Nothing in this phase changes
> application code. Stack inspection is based on the real files (verified), so the
> hypotheses listed in `refactor-instructions-fsy-compass.md` are corrected where
> they were wrong.

## 1. Versions & environment

| Item | Value |
|---|---|
| Next.js | `15.5.25` (installed; `package.json` range `^15.5.25`) |
| React / React DOM | `19.0.0` (pinned) |
| TypeScript | `^5.7.3` |
| Tailwind CSS | `^3.4.17` (v3 → still uses `tailwind.config.ts`) |
| PostCSS / Autoprefixer | `^8.4.49` / `^10.4.20` |
| Supabase JS | `@supabase/supabase-js ^2.47.10`, `@supabase/ssr ^0.5.2` |
| Framer Motion | `^13.1.1` |
| Zod | `^3.24.1` |
| Auth | `jose ^5.9.6`, `bcryptjs ^2.4.3` |
| Misc | `sonner`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate` |
| Node in use | `v24.18.0`; npm `11.16.0` |
| `.nvmrc` | **missing** |
| `engines` / `packageManager` in `package.json` | **missing** |
| `.env.example` | **present** (Supabase URL/anon/service-role, SESSION_SECRET; backup vars commented) |
| `.env.local` | present, gitignored, contains real project values |
| `.gitignore` | present; covers `node_modules`, `.next`, `out`, `coverage`, `*.tsbuildinfo`, `.env*` (except example? — it ignores `.env` and `.env*.local` but **not** `.env.example`, which is correct), `.DS_Store`, `.vercel`, pdf |
| `.editorconfig` / `.prettierrc` / `.prettierignore` | **missing** |
| Test runner / CI quality workflow | **missing** (only `backup.yml` and `keep-alive.yml` exist) |
| `middleware.ts` location | repo root (Next 15 convention; not renamed to `proxy.ts`, which is a Next 16 change) |
| App Router layout | `app/` at repo root (not `src/`) |

**Next.js note:** installed version is 15.x, so `middleware.ts` stays as-is and the
Next 16 `proxy.ts` rename/codemod must **not** be applied.

## 2. Baseline gates

Commands run from a clean `npm ci`:

| Gate | Command | Result |
|---|---|---|
| Install | `npm ci` | ✅ 3 vulnerabilities (1 moderate, 2 high) reported by npm |
| Types | `npx tsc --noEmit` | ✅ pass (0 errors) |
| Lint | `npx next lint` | ✅ pass (0 warnings/errors) |
| Build | `npm run build` | ✅ pass |
| Format | — | ❌ no formatter configured |
| Test | — | ❌ no test runner configured |
| Dead code | `npx knip` | ⚠️ runs; findings in §5 |

### Baseline route table (`next build`)

```
Route (app)                                 Size  First Load JS
┌ ○ /                                      123 B         103 kB
├ ○ /_not-found                            991 B         104 kB
├ ƒ /admin                               10.8 kB         207 kB
├ ƒ /agenda                              9.82 kB         205 kB
├ ○ /apple-icon.png                          0 B            0 B
├ ƒ /dashboard                            6.9 kB         202 kB
├ ○ /icon.png                                0 B            0 B
└ ƒ /login                               21.8 kB         192 kB
+ First Load JS shared by all             103 kB
ƒ Middleware                             98.3 kB
```

`/` statically redirects to `/dashboard`. `/admin`, `/agenda`, `/dashboard`,
`/login` are dynamic (session-dependent). These routes and sizes are the reference
the refactor must not regress.

## 3. File inventory

Legend — **Verdict:** `keep` · `move → <path>` · `merge → <path>` ·
`delete (evidence)` · `needs owner decision`. Files are tracked unless noted.

### 3.1 `app/` (routes + server actions)

| path | responsibility | imported by / entry | verdict |
|---|---|---|---|
| `app/layout.tsx` | root HTML shell, font, metadata/viewport | Next | keep → `src/app/layout.tsx` |
| `app/page.tsx` | redirect `/` → `/dashboard` | Next | keep → `src/app/(app)/page.tsx` |
| `app/loading.tsx` | global loading UI (temple logo) | Next | keep → `src/app/loading.tsx` |
| `app/globals.css` | Tailwind layers + design tokens + print CSS | `layout.tsx` | keep → `src/app/globals.css` |
| `app/icon.png`, `app/apple-icon.png` | favicons | Next convention | keep (do not move) |
| `app/login/page.tsx` | login route (company / leadership / guest) | Next | keep → `src/app/(auth)/login/page.tsx` |
| `app/dashboard/page.tsx` | dashboard route; fetches + branches company/leadership | Next | keep → `src/app/(app)/dashboard/page.tsx` |
| `app/agenda/page.tsx` | agenda route; fetches events/plans/groups | Next | keep → `src/app/(app)/agenda/page.tsx` |
| `app/admin/page.tsx` | admin route; fetches companies/events/leaders | Next | keep → `src/app/(app)/admin/page.tsx` |
| `app/actions/auth.ts` | login/logout/guest server actions | `login-form.tsx` | move → `src/features/auth/actions.ts` |
| `app/actions/plans.ts` | save/toggle plan actions | `plan-editor.tsx` | move → `src/features/planning/actions.ts` |
| `app/actions/scripture.ts` | save scripture action | `scripture-editor.tsx` | move → `src/features/scripture/actions.ts` |
| `app/actions/companies.ts` | company CRUD + coordinator assignment | `company-form.tsx`, panels | move → `src/features/companies/actions.ts` |
| `app/actions/events.ts` | event CRUD | `event-form.tsx`, `events-panel.tsx` | move → `src/features/events/actions.ts` |
| `app/actions/leaders.ts` | leader create/update | `leader-form.tsx`, `leader-edit-dialog.tsx` | move → `src/features/leaders/actions.ts` |
| `app/admin/actions/trigger-backup.ts` | dispatches the GitHub backup workflow | `backup-button.tsx` | move → `src/features/admin/actions.ts` (merge with `features/admin`) |

### 3.2 `components/`

| path | responsibility | imported by | verdict |
|---|---|---|---|
| `components/app-shell.tsx` | app chrome wrapper (header + guest banner) | page routes | move → `src/components/layout/app-shell.tsx` |
| `components/app-header.tsx` | top nav / session menu | `app-shell` | move → `src/components/layout/app-header.tsx` |
| `components/brand-logos.tsx` | brand SVG components + unused `APP_*` consts | 14 files | move → `src/components/shared/brand-logos.tsx` (drop unused consts/`LogoLetters`) |
| `components/progress-ring.tsx` | SVG progress ring + `progressColor` | dashboards | move → `src/components/shared/progress-ring.tsx` |
| `components/fsy-countdown.tsx` | countdown to FSY start | dashboards | move → `src/components/shared/fsy-countdown.tsx` |
| `components/warning-notebook.tsx` | small "needs planning" icon | agenda components | move → `src/components/shared/warning-notebook.tsx` |
| `components/login-form.tsx` | login UI (3 modes) | `app/login/page.tsx` | move → `src/features/auth/components/login-form.tsx` |
| `components/ui/badge.tsx` | shadcn badge with variants | `admin-panel.tsx` | merge → `src/components/ui/badge.tsx` (add soft/tinted variant) |
| `components/ui/soft-badge.tsx` | tinted pill with `color` prop | 3 agenda/dashboard files | merge → into `badge.tsx` |
| `components/ui/button.tsx` | shadcn button (`touch` size) | many | keep → `src/components/ui/button.tsx` |
| `components/ui/card.tsx` | shadcn card | many | keep |
| `components/ui/checkbox.tsx` | shadcn checkbox | forms | keep |
| `components/ui/dialog.tsx` | shadcn dialog | agenda/admin | keep |
| `components/ui/input.tsx` | shadcn input | forms | keep |
| `components/ui/label.tsx` | shadcn label | forms | keep |
| `components/ui/select.tsx` | shadcn select | admin forms | keep |
| `components/ui/sonner.tsx` | toaster | `app/layout.tsx` | keep |
| `components/ui/tabs.tsx` | shadcn tabs | `admin-panel.tsx` | keep |
| `components/ui/textarea.tsx` | shadcn textarea | plan editor | keep |
| `components/ui/accordion.tsx` | shadcn accordion | **none** | delete (evidence §5) |
| `components/ui/separator.tsx` | shadcn separator | **none** | delete (evidence §5) |
| `components/ui/switch.tsx` | shadcn switch | **none** | delete (evidence §5) |
| `components/agenda/agenda-view.tsx` | agenda calendar/cards + day carousel orchestration | `app/agenda/page.tsx` | move → `src/features/agenda/components/agenda-view.tsx` |
| `components/agenda/day-carousel.tsx` | day selector | agenda view + company modal + admin events | move → `src/features/agenda/components/day-carousel.tsx` |
| `components/agenda/company-plans-modal.tsx` | leadership audit modal (companies + CAs) | agenda view, leadership dashboard | move → `src/features/planning/components/company-plans-modal.tsx` |
| `components/agenda/plan-editor.tsx` | single-plan editor form | `event-plan-editor` | move → `src/features/planning/components/plan-editor.tsx` |
| `components/agenda/event-plan-editor.tsx` | plan editor + summaries per activity | agenda view | move → `src/features/planning/components/event-plan-editor.tsx` |
| `components/agenda/agenda-export.tsx` | print/PDF agenda portal | agenda view | move → `src/features/agenda/export/agenda-export.tsx` |
| `components/dashboard/company-dashboard.tsx` | company overview (server) | `app/dashboard/page.tsx` | move → `src/features/dashboard/components/company-dashboard.tsx` |
| `components/dashboard/leadership-dashboard.tsx` | leadership overview + stats | `app/dashboard/page.tsx` | move → `src/features/dashboard/components/leadership-dashboard.tsx` |
| `components/dashboard/day-progress-cards.tsx` | per-day progress cards | company dashboard | move → `src/features/dashboard/components/day-progress-cards.tsx` |
| `components/dashboard/scripture-editor.tsx` | scripture of the day editor | company dashboard | move → `src/features/scripture/components/scripture-editor.tsx` |
| `components/admin/admin-panel.tsx` | admin tabs shell | `app/admin/page.tsx` | move → `src/features/admin/components/admin-panel.tsx` |
| `components/admin/companies-panel.tsx` | companies list + CRUD | admin panel | move → `src/features/companies/components/companies-panel.tsx` |
| `components/admin/company-form.tsx` | company create/edit form | companies panel | move → `src/features/companies/components/company-form.tsx` |
| `components/admin/leader-form.tsx` | create leader | admin panel | move → `src/features/leaders/components/leader-form.tsx` |
| `components/admin/leader-edit-dialog.tsx` | edit leader | admin panel + dashboard | move → `src/features/leaders/components/leader-edit-dialog.tsx` |
| `components/admin/events-panel.tsx` | events list by day | admin panel | move → `src/features/events/components/events-panel.tsx` |
| `components/admin/event-form.tsx` | event create/edit form | events panel | move → `src/features/events/components/event-form.tsx` |
| `components/admin/backup-button.tsx` | manual backup trigger | admin panel | move → `src/features/admin/components/backup-button.tsx` |
| `components/guest/guest-banner.tsx` | guest-mode banner | `app-shell` | move → `src/features/guest/components/guest-banner.tsx` |
| `components/guest/guest-welcome.tsx` | animated guest tour modal | `app-shell` | move → `src/features/guest/components/guest-welcome.tsx` |

### 3.3 `lib/`

| path | responsibility | imported by | verdict |
|---|---|---|---|
| `lib/auth.ts` | session resolution + `requireAdmin`/`requireCompany` (+ unused re-exports) | 11 files | move → `src/features/auth/session.ts` (drop unused re-exports) |
| `lib/session.ts` | edge-safe signed JWT helpers | auth, middleware | move → `src/features/auth/session-token.ts` (or `lib/session.ts`) |
| `lib/supabase/admin.ts` | service-role client | many server files | move → `src/lib/supabase/admin.ts` + `import "server-only"` |
| `lib/supabase/server.ts` | SSR client (cookies) | auth, actions | move → `src/lib/supabase/server.ts` |
| `lib/supabase/client.ts` | browser client | **none** | delete (evidence §5) |
| `lib/planning.ts` | plan-group builders + types | agenda/dashboard | move → `src/features/planning/planning.ts` |
| `lib/agenda-schedule.ts` | official agenda data (954 lines) | `guest-data` | move → `src/features/agenda/schedule.ts` |
| `lib/guest-data.ts` | mock dataset for guest mode | agenda/dashboard/admin/login | move → `src/features/guest/guest-data.ts` |
| `lib/validations.ts` | all Zod schemas (one file) | actions | split → `src/features/*/schemas.ts` |
| `lib/types.ts` | domain types + cookie names | many | split → per-feature `types.ts`; shared DB types via generated `src/types/database.ts` |
| `lib/constants.ts` | roles, activity types, colors, app name, statuses | 17 files | split: roles/activity/colors → feature schemas; global → `src/lib/constants.ts` |
| `lib/utils.ts` | `cn`, formatters, date/time helpers | many | move → `src/lib/utils.ts` (drop unused helpers) |

### 3.4 `supabase/`

| path | responsibility | verdict |
|---|---|---|
| `supabase/schema.sql` | full schema (tables, RPCs, RLS) — aggregate | keep; document as current source of truth (see §8) |
| `supabase/seed.sql` | dev seed companies + full agenda | keep; document dev-only |
| `supabase/migrations/0002_roles_and_activity_type.sql` | role rename + `target_roles` migration + RPC | keep immutable |
| `supabase/migrations/0003_event_requires_planning.sql` | add `requires_planning` | keep immutable |
| `supabase/migrations/0004_agenda_diaria_fsy_2027.sql` | replaces events with official agenda (data) | keep immutable |

### 3.5 Root, tooling, assets

| path | responsibility | verdict |
|---|---|---|
| `README.md` | project docs | rewrite in Phase 7 |
| `AGENDA DE ATIVIDADES DIÁRIAS - FSY 2027.numbers` | reference spreadsheet (accented name) | move → `docs/reference/daily-activities-agenda-fsy-2027.numbers` |
| `FSY Planner 2027 Website.pdf` | reference PDF | move → `docs/reference/fsy-planner-2027-website.pdf` |
| `FSY_Compass_Interview_Prep.md` | personal interview prep | move → `docs/internal/` + needs owner decision |
| `agent-instructions-compass-fsy.md` | agent/host task notes | merge into `AGENTS.md` in Phase 7 |
| `listFilesFolders.md` (untracked, 1.6 MB) | temporary file listing | delete (Phase 1) |
| `refactor-instructions-fsy-compass.md` (untracked) | this refactor brief | move → `docs/refactor/` (Phase 1) |
| `img/fullLogo.jpg` | brand asset, `FullLogo` | move → `public/images/brand/` |
| `img/miniTempleLogo.jpg` + `img/miniTempleLogo.png` | duplicate brand asset | keep one format, move; other → `docs/reference/unused-assets/` |
| `img/logoLetters.webp` | brand letters (only `LogoLetters`, unused) | move to unused-assets unless used |
| `img/loginLogo.png` | `LoginLogo` | move → `public/images/brand/` |
| `.github/workflows/backup.yml` | daily pg_dump backup | keep |
| `.github/workflows/keep-alive.yml` | Supabase keep-alive | keep |
| `middleware.ts` | session refresh + route guard | move → `src/middleware.ts` |
| `tsconfig.json`, `next.config.mjs`, `postcss.config.mjs`, `eslint.config.mjs`, `components.json`, `tailwind.config.ts` | config | update for `src/` |
| `next-env.d.ts` | **tracked** generated file | `git rm --cached` (Phase 1) |
| `tsconfig.tsbuildinfo` | generated, untracked/ignored | leave ignored |
| `package-lock.json` | lockfile | keep (npm-managed only) |
| `.env.example` | env template | extend as env grows |

## 4. Dead code evidence (knip)

`npx knip` run on the baseline. Every removal still needs the Phase 2 evidence rule
(knip + project-wide search + not a framework convention + build passes).

**Unused files (4):** `components/ui/accordion.tsx`, `components/ui/separator.tsx`,
`components/ui/switch.tsx`, `lib/supabase/client.ts`.
Independently confirmed: `git grep` found no importer for any of them.

**Unused dependencies (3):** `@radix-ui/react-accordion`, `@radix-ui/react-separator`,
`@radix-ui/react-switch` (only used by the unused files above).

**Unused devDependencies (2):** `eslint`, `eslint-config-next` — **false positives**
(currently referenced from `eslint.config.mjs`/`next lint`; keep).

**Unlisted dependencies (2):** `@eslint/eslintrc`, `postcss-load-config` — referenced
from config files but not declared; Phase 1 should declare or simplify.

**Unused exports / types (35):** includes `APP_BRAND`, `APP_LOCATION`,
`APP_NAME`, `BRAND_COLORS`, `eventColorLabel`, `roleLabel`, `formatDateShort`,
`formatMonthShort`, `isSameDay`, `LogoLetters`, `ScheduleRole`, `PlanSlot`,
`NoPlanningNotice`, `badgeVariants`, `buttonVariants`, `CardFooter`,
`DialogPortal/Overlay/Close/Footer`, several `Select*` primitives,
`signCompanySession/verifyCompanySession/signGuestSession/verifyGuestSession`
(re-exported by `lib/auth.ts` but unused), `clearCompanySession`,
`clearGuestSession`, `updateConsultants`, `assignCoordinator`, `BadgeProps`,
`ButtonProps`.

> shadcn primitive sub-exports (e.g. `DialogFooter`, `SelectLabel`) are **not**
> dead: they are the standard public surface of generated primitives and will be
> kept to preserve the shadcn convention. Truly unused domain helpers/constants
> (`APP_*`, `BRAND_COLORS`, `eventColorLabel`, `roleLabel`, `formatDateShort`,
> `formatMonthShort`, `isSameDay`, `LogoLetters`) are candidates for removal.

## 5. Duplication

1. **Badges.** `components/ui/badge.tsx` (shadcn, `cva` variants) and
   `components/ui/soft-badge.tsx` (tinted pill with `color` prop) overlap.
   Merge into one `Badge` with an extra `soft`/tint variant; update the 3
   `SoftBadge` call sites and the 1 `Badge` call site.
2. **Admin forms.** `company-form`, `leader-form`, `event-form` repeat the same
   pattern (`useActionState` + `useEffect` toast + pending state + cancel/submit).
   Extract a small shared form wrapper/hook when consolidating.
3. **Dashboards.** `company-dashboard` and `leadership-dashboard` both build
   day keys, per-day progress and completion percentages. Extract shared
   progress/day helpers into `features/dashboard` (or `features/planning`).
4. **Planning editors.** `plan-editor` and `event-plan-editor` overlap; keep both
   but share the save/complete state machine.
5. **Agenda data triplication.** The official agenda exists in **three** places:
   `lib/agenda-schedule.ts`, `supabase/seed.sql`, and
   `supabase/migrations/0004_agenda_diaria_fsy_2027.sql`. The TypeScript file is
   documented as the single source of truth; the two SQL copies can drift. Also,
   `ScheduleEvent.participants` is never consumed. Propose (not apply) generating
   SQL from the TS source, or document the accepted duplication.
6. **Brand images.** `img/miniTempleLogo.jpg` and `.png` are the same asset in two
   formats.
7. **Action result shapes.** Five different `*ActionState` interfaces
   (`ActionState`, `CompanyActionState`, `EventActionState`, `LeaderActionState`,
   `SavePlanState`, `SaveScriptureState`, `TriggerBackupState`) all
   `{ error?, success? }`. Replace with one shared `ActionResult`.

## 6. Security & correctness review (report only)

**Session / cookies.** `lib/session.ts` signs JWTs with `jose` (HS256) using
`SESSION_SECRET`, with a **hard-coded dev fallback** when the var is missing
(`"dev-only-insecure-secret-change-me"`). Cookies set in `app/actions/auth.ts`
are `httpOnly`, `sameSite: "lax"`, `secure` only in production, with finite
`maxAge` (30d company, 7d guest). Verdict: acceptable, but the fallback secret
should fail fast in production.

**Authorization.** Every admin action re-checks guest → `requireAdmin()`;
`saveScripture` re-checks `requireCompany()`; `savePlan`/`toggleCompleted`
re-check session + that the event targets the caller's role. Middleware also
guards `/dashboard`, `/agenda`, `/admin`. Good. Note `deleteCompany(id)` /
`deleteEvent(id)` accept a raw typed id with no UUID validation (low risk).

**Validation.** Zod validates login, plan save, scripture, company/event upsert,
leader create/update, coordinator assignment. Exceptions:
`updateConsultants` validates manually (not with a schema),
`toggleCompleted` uses no schema (args are typed but trust the client).

**Service role.** `lib/supabase/admin.ts` uses `SUPABASE_SERVICE_ROLE_KEY` and is
imported only from server code, but it has **no `import "server-only"`** guard —
add it. `lib/supabase/client.ts` (browser client) is unused.

**Backup action.** `app/admin/actions/trigger-backup.ts` re-authenticates with
password and requires admin; however it returns raw GitHub error text
(`detail.slice(0,200)`) to the client — a minor information-disclosure risk.

**Secrets.** No hard-coded API keys found. `SESSION_SECRET` fallback is the only
hard-coded secret-like value. `.env.local` is gitignored.

**RLS.** All five tables have RLS enabled. Only `profiles_select_own` exists;
`companies`, `company_consultants`, `events`, `activity_plans` have **no
policies** → deny-all to anon/authenticated. The app works because all access uses
the service role (bypasses RLS). This is intentional per README, but it means RLS
is a backstop, not a real guard, and the `SECURITY DEFINER` RPCs are the only
paths exposed (they are only callable by the service role in practice).

**Headers.** `next.config.mjs` defines only `reactStrictMode`; no security headers
(`X-Content-Type-Options`, `Referrer-Policy`, frame protection, `Permissions-Policy`).

## 7. Database drift

- Migrations start at **`0002`** — there is **no `0001`**. The base schema lives
  only in `supabase/schema.sql`.
- `schema.sql` is the **aggregate** (includes `requires_planning` from `0003` and
  the RPC updates from `0002`). `0004` is a **data** migration (delete + reinsert
  the official agenda) that duplicates `seed.sql` and `lib/agenda-schedule.ts`.
- **Source of truth today:** ambiguous. Practically, `schema.sql` represents the
  schema and the migrations are incremental patches for pre-existing databases.
  Risk: a fresh setup that runs only migrations fails (no base); a fresh setup
  that runs `schema.sql` then `0004` re-seeds events.
- **RLS table status:** see §6.

Full write-up and a proposal (do not apply) go to `docs/refactor/DB_PROPOSALS.md`
in Phase 5.

## 8. UI strings & identifiers

- UI copy is **Portuguese (pt-BR)** and lives inline in components and in
  `lib/constants.ts` (labels, error messages). No i18n library. Keep copy as-is.
- Identifiers are **English** (components, functions, variables, types). SQL
  tables/columns are English. Migration filenames: `0002`/`0003` English,
  `0004_agenda_diaria_fsy_2027.sql` Portuguese (existing/immutable).
- Some inline Portuguese remains inside `lib/guest-data.ts` and
  `lib/agenda-schedule.ts` as **data** (activity titles, planning text). This is
  content, not identifiers.
- `components/guest/guest-welcome.tsx` was previously rewritten to remove
  "Para recrutadores" copy (already done before this audit).

## 9. Root clutter / non-code assets

- Committed: PDF (ignored by `.gitignore` `*.pdf`? — it is **tracked anyway**),
  `.numbers` (accented name), `FSY_Compass_Interview_Prep.md`,
  `agent-instructions-compass-fsy.md`.
- Untracked: `listFilesFolders.md` (1.6 MB temp — delete),
  `refactor-instructions-fsy-compass.md` (move to `docs/refactor/`).
- `next-env.d.ts` is **tracked** though generated.

## 10. Needs owner decision

1. `FSY_Compass_Interview_Prep.md` — keep in `docs/internal/` or remove from the
   repo entirely?
2. Debug route `app/debugmodal/` was already removed in this branch; confirm it
   should not be reintroduced behind a dev flag.
3. The agenda source-of-truth triplication (TS vs `seed.sql` vs migration `0004`):
   keep duplicated, or generate SQL from `lib/agenda-schedule.ts`?
4. Should `schema.sql` remain as an aggregate convenience file, or be replaced by
   a proper baseline migration (Supabase CLI workflow)?
