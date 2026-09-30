# FSY Compass — Professional Refactoring Instructions

> **Audience:** an autonomous coding agent working inside the FSY Compass repository.
> **Owner:** Lucas. **Language of code, comments, commits and docs:** English. **Language of the user interface:** unchanged (keep existing UI copy exactly as it is).
> Read this whole document before touching any file. Follow the phases in order.

---

## 1. Mission

FSY Compass was built quickly with AI assistance and works, but it carries unnecessary files, dead code, inconsistent structure and no safety net (tests, CI, conventions). Your mission is to refactor the **entire** application so that the code base looks and behaves like the output of a mature product engineering team at a well-known web company:

- Predictable, feature-oriented folder structure that follows current Next.js / React / TypeScript / Supabase industry conventions.
- No dead code, no debug leftovers, no duplicated logic, no unused dependencies.
- Consistent naming, formatting, typing and error handling everywhere.
- Automated quality gates (types, lint, format, tests, build, CI).
- Clear documentation that lets a new engineer run and understand the project in minutes.

**The product behavior must not change.** This is a refactor, not a redesign and not a feature project.

### What "professional" means here (concretely)

1. A new engineer can locate any feature's UI, server logic, validation and types in one place.
2. Every file has one clear responsibility and a name that says what it is.
3. Nothing in the repository is unused, generated, personal or temporary.
4. TypeScript is strict; there is no `any`, no `@ts-ignore`, no unexplained non-null assertion.
5. Every server action validates input, checks authorization, and returns a consistent result shape.
6. Secrets never reach the client; environment variables are validated at startup.
7. `typecheck`, `lint`, `format:check`, `test` and `build` all pass locally and in CI.
8. Comments explain *why*, never *what*. There are no narrating comments, no commented-out code, no emoji in code, no stub `TODO`s, no leftover `console.log`.

---

## 2. Known context (verify everything against the real code)

The file/folder listing of the project was analysed; the source code was **not** read yet. Treat every statement below as a hypothesis to verify in Phase 0.

**Stack (detected from file names):** Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui (`components.json`, `components/ui/*`), Supabase (`lib/supabase/{admin,client,server}.ts`, `supabase/*.sql`), Next server actions (`app/actions/*`), custom auth/session (`lib/auth.ts`, `lib/session.ts`, `middleware.ts`), a guest mode with mock data (`lib/guest-data.ts`, `components/guest/*`).

**Domain:** planning tool for FSY (a youth conference program): companies, leaders, events, activity plans, a daily agenda, scripture of the day, per-company and leadership dashboards, an admin area with backup, PDF/agenda export.

**Suspicious items already visible in the tree:**

| Item | Concern |
|---|---|
| `app/debugmodal/` (`page.tsx`, `debug-modal.tsx`) | Debug route shipped as part of the app. |
| `tsconfig.tsbuildinfo`, `next-env.d.ts` | Generated files; must not be versioned. |
| `listFilesFolders.md` | Temporary listing; delete from the repo. |
| `FSY_Compass_Interview_Prep.md` | Personal document, not part of the product. |
| `agent-instructions-compass-fsy.md` | Agent instructions with a non-standard name. |
| `FSY Planner 2027 Website.pdf`, `AGENDA DE ATIVIDADES DIÁRIAS - FSY 2027.numbers` | Reference material at the repo root, with spaces/accents in names. |
| `img/` at the root with `miniTempleLogo.jpg` **and** `.png`, `fullLogo.jpg`, `logoLetters.webp`, `loginLogo.png` | Static assets outside `public/`; probable duplicates. |
| `app/actions/*.ts` **and** `app/admin/actions/trigger-backup.ts` | Server actions in two different places with two different conventions. |
| `components/` root mixes loose files (`app-header`, `app-shell`, `login-form`, `brand-logos`, `progress-ring`, `fsy-countdown`, `warning-notebook`) with feature folders | No consistent organization. |
| `components/ui/badge.tsx` and `components/ui/soft-badge.tsx` | Likely one component with a missing `variant`. |
| `lib/` mixes infrastructure and domain logic (`planning.ts`, `agenda-schedule.ts`, `guest-data.ts`, `session.ts`, `auth.ts`, `constants.ts`, `types.ts`, `validations.ts`) | Domain code should live with its feature. |
| `supabase/schema.sql` **plus** migrations starting at `0002_*`; a migration name in Portuguese (`0004_agenda_diaria_fsy_2027.sql`) | Possible drift between `schema.sql` and migrations; unclear source of truth. |
| No test files, no CI config, no formatter config, no `.env.example` visible | Missing safety net. (Dotfiles were not in the listing: check whether they exist before creating them.) |

---

## 3. Hard rules (never violate)

1. **Preserve behavior.** No visible change in UI, routes (URLs), data, permissions or copy unless this document explicitly says so. If unsure, do not change it and record the doubt in `docs/refactor/OPEN_QUESTIONS.md`.
2. **Work on a branch:** `refactor/professional-structure`. Never commit to `main`. Never force-push. Never rewrite history.
3. **One commit per logical step** using Conventional Commits (`refactor:`, `chore:`, `docs:`, `test:`, `build:`, `ci:`). Each commit must leave the project in a state where `typecheck` and `build` pass.
4. **Never touch** `node_modules/`, `package-lock.json` by hand (use `npm` commands), `.env*` files with real secrets, or any file outside the repository.
5. **Database is read-only for you.** Do not connect to Supabase, run SQL, or edit a migration that may already have been applied. New SQL is only *proposed* in `docs/refactor/DB_PROPOSALS.md`.
6. **Never delete non-code files** (PDF, `.numbers`, `.md`, images, SQL). Move them (`git mv`) or list them under "Needs owner decision" in the audit. Only delete: generated files, provably dead code (see Phase 2 evidence rules) and temporary files.
7. **No suppressions to make errors disappear:** no `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `as any`, `as unknown as X` or `!` unless a comment explains exactly why it is unavoidable. Fix the cause.
8. **No new runtime dependencies** unless the audit justifies them and the owner approved. Allowed dev tooling is listed in Phase 1.
9. **Small, verifiable steps.** Move or change a limited group of files, run the quality gates, commit. If a gate fails twice on the same step, `git revert`/`git checkout` that step, write what happened in the report, and continue with the next independent step.
10. **Do not invent.** If a file, table, env var or behavior is not clearly understood, read the code that uses it before deciding. Never guess.
11. **Do not expose secrets.** Never print, log or commit values of API keys, service-role keys or cookies.

---

## 4. Operating protocol

### 4.1 Loop for every phase

1. **Plan:** write 5–10 lines about what will change and why.
2. **Change:** apply the changes in small batches (use `git mv` for moves so history is preserved).
3. **Gates:** run the quality gates below.
4. **Commit:** Conventional Commit message.
5. **Report:** append a short entry to `docs/refactor/PROGRESS.md` (format in Appendix A).

### 4.2 Quality gates

Run after every batch (as they become available in Phase 1):

```bash
npm run typecheck      # tsc --noEmit
npm run lint
npm run format:check
npm run test
npm run build
npm run knip           # unused files, exports, dependencies
```

Before Phase 1 exists, use `npx tsc --noEmit`, `npx next lint` (or `npx eslint .`) and `npm run build`.

### 4.3 Stop points

- **Stop after Phase 0** and wait for the owner to reply `APPROVED` (or send corrections). Do not start Phase 1 without it.
- After that, continue automatically **only while all gates pass**. On any unresolved failure, stop and report.
- Stop immediately and ask if a step would require changing the database, changing environment secrets, changing a public URL, or deleting something that is not clearly dead.

---

## 5. Phase 0 — Audit and baseline (read-only, then STOP)

Do **not** modify code in this phase. Produce documents only.

1. **Versions and setup.** Read `package.json`, `next.config.mjs`, `tsconfig.json`, `tailwind.config.ts`, `eslint.config.mjs`, `components.json`, `postcss.config.mjs`, `README.md`, `agent-instructions-compass-fsy.md`. Record: Next.js, React, TypeScript, Tailwind, Supabase client versions; Node version in use; whether `.gitignore`, `.env.example`, `.nvmrc` exist. Adapt later phases to the real versions (for example: from Next.js 16 on, `middleware.ts` is renamed `proxy.ts` — follow the official upgrade guide/codemod only if the installed version requires it; Tailwind v4 uses CSS-first configuration instead of `tailwind.config.ts`).
2. **Baseline.** Run `npm ci`, `npx tsc --noEmit`, lint and `npm run build`. Record results and the route table printed by the build. This is the reference the refactor must not regress.
3. **File inventory.** Ignore `node_modules`. For every remaining file write one row: `path | responsibility | imported by | verdict`, where verdict is `keep`, `move → <new path>`, `merge → <path>`, `delete (evidence)` or `needs owner decision`.
4. **Dead code evidence.** Run `npx knip` (install temporarily with `npx`, do not add it yet). Cross-check every finding with a project-wide search (`grep -rn`) for the symbol and for dynamic usage (string paths, `dynamic()`, route conventions). Classify: unused files, unused exports, unused dependencies, unused shadcn/ui components.
5. **Duplication.** List duplicated logic, duplicated types, near-identical components (start with `badge`/`soft-badge`, the admin forms `company-form`/`leader-form`/`event-form`, the two dashboards, `plan-editor`/`event-plan-editor`), duplicated constants and duplicated images.
6. **Security and correctness review (report only).** Check and list findings for:
   - Custom session/cookie handling in `lib/session.ts` and `lib/auth.ts`: signed or encrypted? `httpOnly`, `secure`, `sameSite`, expiry?
   - Does **every** server action re-check authentication *and* role before acting? (Do not trust the UI or middleware alone.)
   - Is input validated with a schema on the server for every action?
   - Is `lib/supabase/admin.ts` (service role) only reachable from server code? Is `import "server-only"` present?
   - `app/admin/actions/trigger-backup.ts`: authorization, side effects, error handling.
   - Any secret, key or credential hard-coded anywhere.
   - Row Level Security status of every table in `supabase/schema.sql`.
7. **Database drift.** Compare `supabase/schema.sql` with `0002`–`0004` migrations: is there a `0001`? Is `schema.sql` the union of them? Which is the source of truth? Report only.
8. **UI/strings survey.** Are user-facing strings scattered inside components? Are identifiers in Portuguese anywhere (variables, functions, types, file names)? List them.
9. **Deliverables** (create these files, nothing else):
   - `docs/refactor/AUDIT.md` (all of the above, with tables)
   - `docs/refactor/PLAN.md` (the concrete old → new path map for Phase 3 and the ordered list of commits you intend to make)
   - `docs/refactor/OPEN_QUESTIONS.md`

Then write "Phase 0 complete — waiting for APPROVED" and stop.

---

## 6. Phase 1 — Repository hygiene and tooling

**Goal:** a clean repository with automated quality gates, before any structural change.

1. **`.gitignore`** must cover: `node_modules`, `.next`, `out`, `coverage`, `*.tsbuildinfo`, `next-env.d.ts`, `.env*` (except `.env.example`), `.DS_Store`, `.vercel`, `.supabase`, editor folders. Remove already-tracked generated files with `git rm --cached` (`tsconfig.tsbuildinfo`, `next-env.d.ts`).
2. **Environment.** Create `.env.example` listing every variable actually used (names only, empty or dummy values, one-line comment each). Add `src/lib/env.ts` (or `lib/env.ts` until Phase 3 moves it) that validates variables with the schema library already used in the project (`zod`, if present) and exports a typed `env` object. Split server-only and public variables. Replace direct `process.env.X` reads across the code with `env.X`.
3. **Runtime pinning.** Add `.nvmrc` and `engines` in `package.json` matching the Node version in use; add `packageManager`.
4. **Formatting.** Add dev dependencies `prettier` and `prettier-plugin-tailwindcss`; add `.prettierrc.json`, `.prettierignore` and `.editorconfig`. Run `prettier --write` **once, in its own commit** (`style: apply prettier`), so later diffs stay readable.
5. **Linting.** Extend the existing flat ESLint config with: Next.js core-web-vitals + TypeScript rules, import sorting (`eslint-plugin-simple-import-sort`), unused imports removal, `no-console` (allow `warn`/`error`), `@typescript-eslint/no-explicit-any`, `@typescript-eslint/consistent-type-imports`. Fix violations properly.
6. **TypeScript strictness.** In `tsconfig.json` enable `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`. Fix the resulting errors in typed code, not with casts. If the error count is very large, enable flags one at a time, one commit each.
7. **Scripts** in `package.json`: `dev`, `build`, `start`, `lint`, `lint:fix`, `typecheck`, `format`, `format:check`, `test`, `test:watch`, `knip`.
8. **Root cleanup.**
   - Create `docs/`. Move `FSY Planner 2027 Website.pdf` and `AGENDA DE ATIVIDADES DIÁRIAS - FSY 2027.numbers` to `docs/reference/` with clean names (`fsy-planner-2027-website.pdf`, `daily-activities-agenda-fsy-2027.numbers`).
   - `FSY_Compass_Interview_Prep.md` is personal: move it to `docs/internal/` and list it under "Needs owner decision" (the owner may want it outside the repo). Do not delete it.
   - `listFilesFolders.md`: delete (temporary).
   - `agent-instructions-compass-fsy.md`: keep until Phase 7, where it is merged into `AGENTS.md`.
9. **Test runner.** Add `vitest` (+ `@vitest/coverage-v8`) and a `vitest.config.ts` with the same path alias as `tsconfig`. Add one trivial passing test so the pipeline is proven.
10. **Characterization tests (before moving logic).** For the pure logic files — `lib/planning.ts`, `lib/agenda-schedule.ts`, `lib/validations.ts`, `lib/utils.ts` — write tests that pin down **current** behavior (including odd behavior). Do not "fix" behavior here; if something looks like a bug, list it in `OPEN_QUESTIONS.md`. These tests protect the moves in Phase 3.

---

## 7. Phase 2 — Dead code and duplication removal

**Evidence rule:** a file, export or dependency may be removed only if **all** are true: (a) `knip` reports it; (b) a project-wide search finds no static, dynamic or string-based reference; (c) it is not a framework convention file (`page`, `layout`, `loading`, `error`, `route`, `middleware`/`proxy`, `icon`, `apple-icon`); (d) the build still passes. Record every deletion with its evidence in `docs/refactor/PROGRESS.md`.

Tasks:

1. **Debug route.** Remove `app/debugmodal/` entirely after confirming nothing links to it. (If the owner wants to keep it for development, it must be gated behind `process.env.NODE_ENV !== "production"` and excluded from production — record the decision in `OPEN_QUESTIONS.md` instead of guessing.)
2. **Unused shadcn/ui primitives.** Delete each file in `components/ui/` that nothing imports. Keep the shadcn conventions for the ones that remain (do not restyle them).
3. **Merge `badge` and `soft-badge`** into one `Badge` with a `variant` (using `cva` if the project already uses it). Update all usages.
4. **Assets.** Determine which of `miniTempleLogo.jpg/.png`, `fullLogo.jpg`, `logoLetters.webp`, `loginLogo.png` are actually referenced; keep one optimized format per asset (prefer `webp`/`svg`/`png` as appropriate), move to `public/images/brand/`, and replace `<img>` or raw imports with `next/image` where it improves loading. Do not delete unreferenced images: move them to `docs/reference/unused-assets/` and list them in the audit.
5. **Unused exports, types, constants, functions** reported by knip and verified.
6. **Unused dependencies and devDependencies** (`npm uninstall <pkg>`), each verified by search and a successful build.
7. **Debug leftovers:** `console.log`, `debugger`, commented-out code blocks, stale `TODO`/`FIXME`, hard-coded test data outside `guest-data.ts` and `seed.sql`.
8. **Duplicate logic:** extract shared helpers only when the same logic appears three times or more, or when the duplicates must stay in sync. Do not create abstractions for two similar snippets.
9. Add knip to devDependencies with a `knip.json` configured for the Next.js entry points and make `npm run knip` pass.

---

## 8. Phase 3 — Target structure

Adopt a **feature-based structure inside `src/`**. The exact contents come from your Phase 0 inventory; the layout below is the target pattern.

```
fsy-compass/
├── .github/
│   └── workflows/ci.yml
├── docs/
│   ├── architecture.md
│   ├── database.md
│   ├── reference/            # PDFs, spreadsheets, source material
│   └── refactor/             # audit, plan, progress, open questions
├── public/
│   └── images/brand/
├── supabase/
│   ├── migrations/           # timestamped, immutable once applied
│   └── seed.sql
├── src/
│   ├── app/                  # routing only: thin pages, layouts, route handlers
│   │   ├── (auth)/login/page.tsx
│   │   ├── (app)/
│   │   │   ├── layout.tsx    # application shell
│   │   │   ├── page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── agenda/page.tsx
│   │   │   └── admin/page.tsx
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── not-found.tsx
│   │   ├── globals.css
│   │   ├── icon.png
│   │   └── apple-icon.png
│   ├── features/
│   │   ├── auth/             # actions.ts, session.ts, schemas.ts, components/login-form.tsx
│   │   ├── agenda/           # components/, schedule.ts, export/
│   │   ├── planning/         # plan and event-plan editors, planning.ts, schemas.ts, actions.ts
│   │   ├── dashboard/        # company + leadership dashboards, progress cards
│   │   ├── companies/        # actions.ts, schemas.ts, components/
│   │   ├── leaders/          # actions.ts, schemas.ts, components/
│   │   ├── events/           # actions.ts, schemas.ts, components/
│   │   ├── scripture/        # actions.ts, components/scripture-editor.tsx
│   │   ├── admin/            # panel, backup (actions.ts)
│   │   └── guest/            # guest-data.ts, banner, welcome
│   ├── components/
│   │   ├── ui/               # shadcn primitives only, no business logic
│   │   ├── layout/           # app-shell, app-header
│   │   └── shared/           # brand-logos, progress-ring, countdown, etc.
│   ├── lib/
│   │   ├── supabase/         # client.ts, server.ts, admin.ts (server-only)
│   │   ├── env.ts
│   │   ├── constants.ts      # only truly global constants
│   │   └── utils.ts          # cn() and generic helpers
│   ├── types/
│   │   └── database.ts       # generated Supabase types
│   └── middleware.ts         # or proxy.ts, according to the installed Next.js version
├── AGENTS.md
├── README.md
└── (config files: package.json, tsconfig.json, eslint, prettier, vitest, next, postcss, components.json, knip)
```

Adjust this to what the code really contains (for example, if `dashboard` and `agenda` share components, decide by *who owns the code*, not by where it is rendered).

### 8.1 Migration order (each step ends with gates + commit)

1. Create `src/` and move `app/`, `components/`, `lib/` in, then update: `tsconfig.json` `paths` (`@/*` → `./src/*`), `components.json` aliases, Tailwind `content` globs (if Tailwind v3), `vitest.config.ts` alias, and the location of `middleware.ts`.
2. Move `lib/supabase/*`, `lib/utils.ts`, `lib/constants.ts`, `lib/env.ts` to their final places.
3. Create `features/*` and move domain logic out of `lib/` and `app/actions/`: each action file goes to the feature that owns it; `app/admin/actions/trigger-backup.ts` goes to `features/admin/actions.ts`; `lib/planning.ts` → `features/planning/`; `lib/agenda-schedule.ts` → `features/agenda/schedule.ts`; `lib/guest-data.ts` → `features/guest/`; `lib/validations.ts` is split into one `schemas.ts` per feature; `lib/types.ts` is split by feature (shared DB types come from generated `types/database.ts` where possible).
4. Move feature components out of the flat `components/` folder into `features/<name>/components/`. Only generic, business-agnostic components stay in `components/shared` or `components/layout`.
5. Introduce route groups `(auth)` and `(app)` **only if URLs stay identical** (route groups do not change URLs). Move the shell (`app-shell`, `app-header`) into `(app)/layout.tsx` if it is currently repeated per page.
6. Make pages thin: a `page.tsx` fetches data (server component), and renders feature components. No business logic in `app/`.
7. Add `error.tsx`, `global-error.tsx`, `not-found.tsx` and route-level `loading.tsx` where data fetching happens.

### 8.2 Layering rules (enforce with ESLint `no-restricted-imports` or `eslint-plugin-boundaries` if simple)

- `app` may import from `features`, `components`, `lib`.
- `features/x` may import from `components/ui`, `components/shared`, `lib`, `types`. It must **not** import internals of `features/y`; cross-feature use goes through `y`'s public files (`actions.ts`, `schemas.ts`, `types.ts`).
- `components/ui` imports nothing from `features` or `app`.
- `lib` imports nothing from `features`, `components` or `app`.
- `lib/supabase/admin.ts` and every `actions.ts`/data-access file start with `import "server-only"` where applicable (`"use server"` files are for actions only).
- Avoid barrel `index.ts` files (they hurt tree-shaking and hide dependencies); import from the actual file.

### 8.3 Naming conventions

- Files and folders: `kebab-case` (`company-dashboard.tsx`). Route segments follow the URL.
- React components: `PascalCase`, **named exports** (default exports only where Next.js requires them: `page`, `layout`, `loading`, `error`, `not-found`, `route` handlers, config).
- Hooks: `use-thing.ts` exporting `useThing`. Server actions: verbs (`createEvent`, `deleteLeader`). Zod schemas: `createEventSchema`; inferred types: `CreateEventInput`.
- Constants: `SCREAMING_SNAKE_CASE` or `as const` objects. Booleans: `isX`, `hasX`, `canX`.
- Identifiers are English. User-facing text stays in its current language. Do **not** rename database tables/columns.
- Migrations: `YYYYMMDDHHMMSS_short_english_description.sql` for any *new* migration. Existing applied migrations are never renamed or edited.

---

## 9. Phase 4 — Code quality, file by file

Apply the checklist below to **every** source file. Work feature by feature and commit per feature.

### 9.1 React / Next.js

- Server Components by default. Add `"use client"` only where state, effects, event handlers or browser APIs are needed, and push it as far down the tree as possible (small interactive leaves, not whole pages).
- Data fetching happens in server components or server-only data functions; never fetch in `useEffect` if a server component can do it.
- No prop drilling beyond two levels; prefer composition (`children`) over passing many props.
- Components stay small (aim for under ~150 lines); extract subcomponents and hooks by responsibility. One component per file except tiny private helpers.
- Effects only for synchronization with external systems; derive values during render instead of duplicating state.
- Lists have stable keys (never array indices for dynamic lists).
- Use `next/image`, `next/font`, `next/link`; use `next/dynamic` for heavy client-only code (for example the agenda export).
- Each route defines `metadata` (title template in the root layout).

### 9.2 TypeScript

- Explicit return types on exported functions; infer for local ones.
- Derive types from schemas (`z.infer`) and from generated database types instead of hand-writing duplicates.
- Model states with discriminated unions instead of loose optional fields.
- Use `type` imports (`import type { … }`).
- No enums for simple unions; use string literal unions or `as const` objects.

### 9.3 Server actions and data access

Every action follows one skeleton (see Appendix B):

1. `"use server"` file, `import "server-only"` not needed there but data helpers use it.
2. Authenticate and authorize **first** (`requireUser()` / `requireRole("admin")`), using one shared helper — no ad-hoc checks.
3. Parse input with the feature's Zod schema (`safeParse`); never trust `FormData`/arguments.
4. Perform the database operation through the server Supabase client.
5. `revalidatePath`/`revalidateTag` precisely, not globally.
6. Return the shared `ActionResult<T>` shape; never throw raw database errors to the client; log server-side with a small logger helper, not `console.log`.

Also: one Supabase client factory per environment (`server`, `client`, `admin`), no client instantiated inside components, and no service-role key usage outside explicitly admin-only server code.

### 9.4 Authentication and security

Fix what the Phase 0 audit flagged, **without changing the user-visible login/guest flow**:

- Cookies: `httpOnly`, `secure` in production, `sameSite: "lax"` (or stricter), finite expiry, signed/encrypted payload.
- Authorization checked inside every action and every admin page/route, not only in middleware.
- Guest mode must be structurally unable to write to the database.
- Never pass more data to client components than they need (no whole DB rows with private columns).
- Add security headers in `next.config` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` or CSP `frame-ancestors`, `Permissions-Policy`). Verify they do not break the app.

### 9.5 Forms, validation, errors

- One schema per entity in `features/<x>/schemas.ts`, shared by client (form validation) and server (action validation).
- Consistent form pattern across all admin forms (same field components, same pending/disabled state, same error display, same toast usage via `sonner`).
- No silent `catch {}`. Every error path either recovers or reports a user-friendly message and logs technical detail on the server.

### 9.6 Styling

- Tailwind utilities with `cn()` for conditional classes; variants with `cva` for components that have variants.
- Design tokens (colors, radius, spacing, fonts) live in `globals.css` / Tailwind theme as CSS variables; no repeated hex values or arbitrary `[…]` values scattered in components.
- No inline `style={{}}` unless a value is truly dynamic.
- Keep visual output identical; if a token consolidation would change a color, do not do it.

### 9.7 Constants, magic values and copy

- Replace magic numbers/strings (roles, activity types, status values, dates such as event start) with named constants or union types defined once and reused by types, schemas and UI.
- Roles and activity types must have a single source of truth shared by TypeScript and Zod (and documented against the database enum/check constraints).
- Do not translate or reword UI copy. If strings are heavily scattered, group them per feature in a `copy.ts` (or leave them) — do not introduce an i18n library.

### 9.8 Accessibility and UX robustness

- Every input has a `<label>`; icon-only buttons have `aria-label`; images have meaningful `alt` (or `alt=""` if decorative).
- Dialogs, tabs and accordions keep Radix semantics; verify focus is not broken by your changes.
- Loading, empty and error states exist for every data-driven screen.

### 9.9 Comments and documentation in code

- Delete comments that restate the code. Keep comments that explain intent, constraints, business rules (for example, why an agenda rule exists).
- Public helpers with non-obvious contracts get a short JSDoc (`@param`/`@returns` only when it adds information).

---

## 10. Phase 5 — Database folder (report first, then propose)

You do not execute SQL. You make the folder understandable and safe.

1. Write `docs/database.md`: entity list, relationships, roles/permissions model, enum/check values, RLS policies per table (as found in the SQL files), and how the SQL files relate to each other.
2. Resolve the `schema.sql` vs migrations question in writing: state which one is the source of truth today and what the risk is if they diverge. Propose (do **not** apply) a migration strategy in `docs/refactor/DB_PROPOSALS.md`: adopt the Supabase CLI workflow with timestamped migrations, a baseline migration generated from the live schema by the owner, and `schema.sql` regenerated (or removed) from it.
3. List tables missing RLS or with overly broad policies as **findings** with severity.
4. Wire generated types: add a script `db:types` (`supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" > src/types/database.ts`) and type the Supabase clients with `Database`. If the file cannot be generated without credentials, create the script and the typing code, and note in the report that the owner must run it once.
5. Leave `seed.sql` as is, but document what it seeds and that it is for development only.

---

## 11. Phase 6 — Tests and continuous integration

1. **Unit tests (Vitest):** business logic in `features/planning`, `features/agenda/schedule`, every `schemas.ts`, `lib/utils`. Test behavior and edge cases (empty days, boundary times, invalid input), not implementation details. Tests live next to the code as `*.test.ts`.
2. **Component tests (Testing Library):** only for a few high-value components (login form validation, plan editor, admin form). Add `@testing-library/react`, `@testing-library/user-event`, `jsdom` as dev dependencies only if used.
3. **Server action tests:** test the authorization branch (unauthenticated, wrong role, valid role) and validation branch with the Supabase client mocked.
4. **End-to-end smoke (optional, only if time allows):** Playwright covering login → dashboard → agenda in guest mode.
5. **CI:** `.github/workflows/ci.yml` running on `pull_request` and `push` to `main`: checkout, setup Node from `.nvmrc`, `npm ci` with cache, then `typecheck`, `lint`, `format:check`, `test`, `build`, `knip`. Use placeholder public env values for the build. No secrets in the workflow.
6. Add `.github/pull_request_template.md` (summary, screenshots, checklist) and, if the repository uses Dependabot or Renovate, a minimal config.
7. Coverage is a tool, not a goal: aim for meaningful coverage of domain logic (roughly 80%+ there), not a global number.

---

## 12. Phase 7 — Documentation

1. **`README.md`** (rewrite): what FSY Compass is (2–3 sentences), tech stack, prerequisites, setup (`npm ci`, `.env`, database setup), scripts table, project structure (short tree), environment variables table, deployment notes, testing, contribution workflow (branching, Conventional Commits, PR checklist). Accurate to the final code; no marketing language.
2. **`docs/architecture.md`:** layering rules, request flow (page → server component → data → action), auth/session model, guest mode, folder conventions, how to add a new feature (step-by-step checklist).
3. **`AGENTS.md`** (root): merge the still-valid content of `agent-instructions-compass-fsy.md` with the conventions from this refactor (commands, structure, rules, "do/don't"). Then remove the old file. Keep it short and factual.
4. **`docs/decisions/`:** 3–5 short ADRs for the main decisions (feature-based structure, server actions + Zod, Supabase access layers, guest mode isolation, testing strategy).
5. **`CONTRIBUTING.md`** only if it does not duplicate README content; otherwise a section in README is enough.

---

## 13. Phase 8 — Final verification

1. Fresh clone simulation: delete `node_modules` and `.next`, run `npm ci && npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build && npm run knip`. All must pass.
2. Compare the final `next build` route table with the Phase 0 baseline: **same routes**, and bundle sizes not materially larger.
3. Start the app (`npm run dev`) and smoke-test manually, listing what you checked: login, guest mode, dashboard (company and leadership), agenda (day carousel, export), plans and event plans, scripture editing, admin (companies, leaders, events, backup trigger). If you cannot run the app, say so explicitly.
4. Search the repository for leftovers: `console.log`, `debugger`, `TODO`, `FIXME`, `@ts-ignore`, `eslint-disable`, `any`, commented-out code, files with spaces or accents in their names, empty folders.
5. Write `docs/refactor/FINAL_REPORT.md` (Appendix A format) with: before/after tree, file count before/after (excluding `node_modules`), lines of code before/after, dependencies removed, findings still open (especially security and database), and the list of decisions that need the owner.

---

## 14. Definition of Done

- [ ] All eight phases completed and committed on `refactor/professional-structure`
- [ ] `typecheck`, `lint`, `format:check`, `test`, `build`, `knip` pass locally and in CI
- [ ] Same routes and same behavior as the Phase 0 baseline
- [ ] No generated, personal, temporary or duplicated files in the repository
- [ ] No `any`, suppressions, debug logs or commented-out code
- [ ] Every server action: auth → validation → operation → typed result
- [ ] Environment variables validated and documented in `.env.example`
- [ ] Feature-based structure with enforced layering
- [ ] Database findings documented; no SQL executed
- [ ] README, architecture doc, AGENTS.md and ADRs written
- [ ] `docs/refactor/FINAL_REPORT.md` delivered

---

## Appendix A — Report format

Append to `docs/refactor/PROGRESS.md` after every batch:

```md
### <phase / step title> — <date>
- **Changed:** what moved/merged/removed (counts and key paths)
- **Evidence for deletions:** knip finding + search result summary
- **Gates:** typecheck ✅/❌ · lint ✅/❌ · format ✅/❌ · test ✅/❌ · build ✅/❌ · knip ✅/❌
- **Commit:** <hash> <message>
- **Risks / doubts:** anything the owner should review
```

Commit message examples:

```
chore: ignore generated files and add env example
refactor(agenda): move schedule logic into features/agenda
refactor(ui): merge soft-badge into badge variants
test(planning): add characterization tests for plan calculations
ci: add quality workflow
docs: rewrite README and add architecture guide
```

## Appendix B — Reference patterns (adapt to the real code)

**Shared action result type** (`src/lib/action-result.ts`):

```ts
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

**Server action skeleton** (`src/features/events/actions.ts`):

```ts
"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth/session";
import { createEventSchema } from "@/features/events/schemas";
import type { ActionResult } from "@/lib/action-result";
import { createServerClient } from "@/lib/supabase/server";

export async function createEvent(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireRole("admin");

  const parsed = createEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid data.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("events")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) {
    // Log technical detail on the server, return a safe message to the client.
    return { ok: false, error: "Could not create the event." };
  }

  revalidatePath("/admin");
  return { ok: true, data: { id: data.id } };
}
```

**Environment validation** (`src/lib/env.ts`), adapt variable names to those really used:

```ts
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export const env = schema.parse(process.env);
```

If server-only and public variables are separated to avoid bundling secrets into the client, export two objects (`serverEnv`, `clientEnv`) and import `server-only` in the server one.

**Server-only admin client** (`src/lib/supabase/admin.ts`):

```ts
import "server-only";

import { createClient } from "@supabase/supabase-js";

import { serverEnv } from "@/lib/env";

export const supabaseAdmin = createClient(
  serverEnv.NEXT_PUBLIC_SUPABASE_URL,
  serverEnv.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
```

## Appendix C — Anti-patterns to remove on sight

- `any`, `// @ts-ignore`, `as unknown as`, blanket `eslint-disable`
- `useEffect` used for data that a server component could load
- `"use client"` at the top of a page that only has one interactive button
- Business logic inside `page.tsx` or inside JSX
- Copy-pasted forms/dashboards differing by two props
- Files named `utils2`, `helpers`, `misc`, `new`, `final`, `old`, `test`, `temp`
- Comments like `// set the state`, `// loop through items`, `// TODO: implement`
- Raw hex colors and repeated arbitrary Tailwind values
- Unvalidated `FormData`/JSON reaching the database
- Catch blocks that swallow errors
- Secrets or service-role usage reachable from the browser bundle
