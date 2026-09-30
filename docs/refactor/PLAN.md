# Phase 3+ Refactor Plan

Concrete old → new path map and the ordered list of commits. Derived from
`docs/refactor/AUDIT.md`; adjusted as reality demands (record changes in
`PROGRESS.md`).

## Target tree

```
.
├── .github/workflows/{backup,keep-alive,ci}.yml
├── docs/
│   ├── architecture.md
│   ├── database.md
│   ├── decisions/                 # ADRs
│   ├── reference/                 # PDF, spreadsheet, source material
│   └── refactor/                  # audit, plan, progress, open questions, proposals
├── public/images/brand/
├── supabase/
│   ├── migrations/                # existing migrations stay immutable
│   └── seed.sql
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx
│   │   ├── (app)/
│   │   │   ├── layout.tsx         # app shell moves here
│   │   │   ├── page.tsx           # redirect -> /dashboard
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
│   │   ├── auth/       actions.ts, session.ts, session-token.ts, schemas.ts, components/login-form.tsx
│   │   ├── agenda/     components/ (agenda-view, day-carousel), export/agenda-export.tsx, schedule.ts
│   │   ├── planning/   planning.ts, actions.ts, schemas.ts, components/ (plan-editor, event-plan-editor, company-plans-modal)
│   │   ├── dashboard/  components/ (company-dashboard, leadership-dashboard, day-progress-cards)
│   │   ├── companies/  actions.ts, schemas.ts, components/ (companies-panel, company-form)
│   │   ├── leaders/    actions.ts, schemas.ts, components/ (leader-form, leader-edit-dialog)
│   │   ├── events/     actions.ts, schemas.ts, components/ (events-panel, event-form)
│   │   ├── scripture/  actions.ts, schemas.ts, components/scripture-editor.tsx
│   │   ├── admin/      actions.ts, schemas.ts, components/ (admin-panel, backup-button)
│   │   └── guest/      guest-data.ts, components/ (guest-banner, guest-welcome)
│   ├── components/
│   │   ├── ui/         # shadcn primitives only
│   │   ├── layout/     # app-shell, app-header
│   │   └── shared/     # brand-logos, progress-ring, fsy-countdown, warning-notebook
│   ├── lib/
│   │   ├── supabase/   # client.ts (delete), server.ts, admin.ts (server-only)
│   │   ├── env.ts
│   │   ├── action-result.ts
│   │   ├── constants.ts
│   │   └── utils.ts
│   ├── types/database.ts
│   └── middleware.ts
├── AGENTS.md
├── README.md
└── config files
```

## Old → new path map

| old | new |
|---|---|
| `app/*` (except actions) | `src/app/*` (route groups `(auth)` / `(app)`) |
| `app/actions/auth.ts` | `src/features/auth/actions.ts` |
| `app/actions/plans.ts` | `src/features/planning/actions.ts` |
| `app/actions/scripture.ts` | `src/features/scripture/actions.ts` |
| `app/actions/companies.ts` | `src/features/companies/actions.ts` |
| `app/actions/events.ts` | `src/features/events/actions.ts` |
| `app/actions/leaders.ts` | `src/features/leaders/actions.ts` |
| `app/admin/actions/trigger-backup.ts` | `src/features/admin/actions.ts` |
| `lib/auth.ts` | `src/features/auth/session.ts` |
| `lib/session.ts` | `src/features/auth/session-token.ts` |
| `lib/validations.ts` | split into `src/features/*/schemas.ts` |
| `lib/types.ts` | split into `src/features/*/types.ts` + `src/types/database.ts` |
| `lib/planning.ts` | `src/features/planning/planning.ts` |
| `lib/agenda-schedule.ts` | `src/features/agenda/schedule.ts` |
| `lib/guest-data.ts` | `src/features/guest/guest-data.ts` |
| `lib/constants.ts` | `src/lib/constants.ts` (+ feature-local constants) |
| `lib/utils.ts` | `src/lib/utils.ts` |
| `lib/supabase/{admin,server}.ts` | `src/lib/supabase/{admin,server}.ts` |
| `lib/supabase/client.ts` | delete |
| `components/ui/{badge,soft-badge}.tsx` | merge → `src/components/ui/badge.tsx` |
| `components/ui/{accordion,separator,switch}.tsx` | delete |
| `components/{app-shell,app-header}.tsx` | `src/components/layout/` |
| `components/{brand-logos,progress-ring,fsy-countdown,warning-notebook}.tsx` | `src/components/shared/` |
| `components/login-form.tsx` | `src/features/auth/components/` |
| `components/agenda/*` | `src/features/{agenda,planning}/components/` + `features/agenda/export/` |
| `components/dashboard/*` | `src/features/{dashboard,scripture}/components/` |
| `components/admin/*` | `src/features/{admin,companies,leaders,events}/components/` |
| `components/guest/*` | `src/features/guest/components/` |
| `middleware.ts` | `src/middleware.ts` |
| `img/*` | `public/images/brand/` (+ `docs/reference/unused-assets/`) |
| `FSY Planner 2027 Website.pdf` | `docs/reference/fsy-planner-2027-website.pdf` |
| `AGENDA ... .numbers` | `docs/reference/daily-activities-agenda-fsy-2027.numbers` |
| `FSY_Compass_Interview_Prep.md` | `docs/internal/` (owner decision) |
| `agent-instructions-compass-fsy.md` | merged into `AGENTS.md` then removed |

Update points for the `src/` move: `tsconfig.json` `paths` (`@/*` → `./src/*`),
`components.json` aliases, `tailwind.config.ts` `content` globs,
`postcss.config.mjs`, `vitest.config.ts` alias, `middleware.ts` location,
`eslint.config.mjs` ignores.

## Ordered commits (intent)

Phase 1 — hygiene & tooling
1. `chore: ignore generated files and untrack next-env.d.ts`
2. `chore: add env example coverage and validated env module`
3. `chore: pin node version and package manager`
4. `build: add prettier config and editorconfig`
5. `style: apply prettier` (formatting only, no logic)
6. `build: extend eslint with import sort and stricter rules`
7. `build: tighten typescript strictness`
8. `build: add scripts for lint/format/test/knip`
9. `chore: move reference material into docs and delete temp files`
10. `test: add vitest and characterization tests for pure logic`

Phase 2 — dead code & duplication
11. `refactor(ui): merge soft-badge into badge variants`
12. `refactor(ui): remove unused shadcn primitives and deps`
13. `refactor: remove unused exports, constants and helpers`
14. `refactor: unify server action result shape`
15. `build: add knip configuration`
16. `build: remove unused dependencies`

Phase 3 — structure
17. `refactor: move source into src and update aliases`
18. `refactor(lib): split lib into lib/ and features/ boundaries`
19. `refactor(auth): move session and actions into features/auth`
20. `refactor(planning): move planning domain into features/planning`
21. `refactor(agenda): move agenda domain and export`
22. `refactor(dashboard): move dashboards`
23. `refactor(admin): move admin, companies, leaders, events, scripture`
24. `refactor(guest): move guest mode`
25. `refactor(app): split schemas/types per feature`
26. `refactor(app): introduce (auth)/(app) route groups and app shell layout`
27. `refactor(app): add error/global-error/not-found boundaries`

Phase 4 — code quality (feature by feature)
28. `refactor(<feature>): apply quality checklist` (several commits)

Phase 5 — database docs & proposals (no SQL executed)
29. `docs: add database.md`
30. `docs: add database proposals`

Phase 6 — tests & CI
31. `test: add unit and component tests`
32. `ci: add quality workflow`
33. `docs: add pull request template`

Phase 7 — documentation
34. `docs: rewrite README and add architecture`
35. `docs: merge agent instructions into AGENTS.md`
36. `docs: add decision records`

Phase 8 — final verification
37. `docs: add final report` (and any fixes found)

## Notes / risks

- The `src/` move is the highest-risk commit: aliases, Tailwind content globs,
  `components.json`, Vitest alias, and `middleware.ts` must all update together.
  Route URLs must stay identical (route groups do not change URLs).
- `schema.sql` vs migrations: documented, not changed. Any SQL change requires
  owner approval and goes into `docs/refactor/DB_PROPOSALS.md`.
- Guest mode must remain structurally write-proof: keep the `GUEST` short-circuit
  in every action.
