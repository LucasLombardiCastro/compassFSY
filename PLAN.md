# PLAN.md — Compass FSY production-hardening roadmap

Living roadmap and execution tracker. Status checkboxes are ticked as each step
ships in Phase 3. Every step is independently shippable (one PR), keeps the
6-command quality gate green, and is verified against the real code.

> Companion to `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `SPEC.md` and the ADRs.

---

## Goals

- Close every Medium+ security and robustness gap found in the Phase 1 audit,
  without changing product behavior except the two confirmed bugs and the
  explicitly-flagged security hardenings.
- Enforce the server-action authorization contract (guest short-circuit → guard →
  Zod → write → `revalidatePath` → `FormState`) with a shared wrapper so omission
  is impossible and test-detectable.
- Add E2E coverage for the critical flows; strengthen the action tests.
- Produce the four deliverable documents (`AGENTS.md`, `README.md`,
  `ARCHITECTURE.md`, `PLAN.md`) plus a dashboard-metric data dictionary.
- Remove the approved dead/unwanted code (the baseline SEO experiment + cleanup
  candidates); section 9 documents the later, owner-approved public SEO scope.
- Deliver the RAG foundation (design only — no RAG implementation).

## Non-goals

- No framework swap, no ADR reversal, no new API layer, no new browser-side
  Supabase client.
- No database execution: SQL is delivered as reviewed proposals in
  `docs/refactor/DB_PROPOSALS.md` and never run by the agent.
- No RAG implementation (embedding/vector store/assistant UI are design-only).
- No test-coverage inflation (behavior over implementation, per ADR 0005).

---

## Step ordering (each ship independently; gate green after each)

Themes are sequenced by impact vs. effort. Security first, then the two confirmed
correctness bugs, then tests/types, then code quality, then cleanup, then docs,
then observability, then the RAG foundation.

### 0. Baseline hygiene

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| B-01 | Revert the uncommitted SEO work (not part of the final baseline) | Medium | Low | Low | — | `git checkout` the 7 modified tracked files and delete the 3 untracked SEO files (`src/app/robots.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`) atomically; gate green | [x] |

### 1. Security

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| S-01 | Add Zod + target-role check to `toggleCompleted`; UUID-validate `deleteCompany`/`deleteEvent`/`deleteConsultant` | High | Low | Low | B-01 | Matrix has no gap; action tests cover the branches | [x] |
| S-02 | Make `getProfileUser` fail closed (return `null` when no `profiles` row) | High | Low | Low | B-01 | No Supabase user without a profile row gets a session | [ ] |
| S-03 | Shared `authedAction({ role, schema, handler })` wrapper; migrate all actions to it | High | Medium | Medium | S-01 | Guest short-circuit + guard + validation are structurally enforced; a test fails if any exported action skips the wrapper | [ ] |
| S-04 | Add CSP + HSTS security headers | Medium | Low | Medium | B-01 | Headers present in `next.config.mjs`; smoke test still passes; no broken inline scripts | [ ] |
| S-05 | Company password min 4→8 and bcrypt cost 10→12 (behavior flag: tighter admin validation) | Medium | Low | Low | B-01 | Schema + hashing updated; existing hashes unaffected | [x] |
| S-06 | Dependency audit remediation: `npm audit fix` for transitive vulns + approved `zod@4` upgrade | Medium | Medium | Medium | S-01 | `npm audit` has no High/Critical; 42 tests + gate green | [x] |

### 2. Robustness (confirmed bugs)

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| R-01 | Make `toDateKey` timezone-aware (`America/Sao_Paulo`) + boundary test | High | Low | Low | B-01 | Late-night events bucket to the correct local day; new boundary test | [x] |
| R-02 | Count a separated event complete only when all slots are complete (dashboard `completedEventIds`) | High | Low | Low | B-01 | Separated-event progress matches `planning.ts` "all slots" rule; unit test | [x] |
| R-03 | `toggleCompleted` reports success only when a row changed (or upserts) | Low | Low | Low | S-01 | No misleading success on 0-row update | [ ] |
| R-04 | Document + test last-write-wins concurrency and upsert idempotency | Low | Low | Low | — | `save_activity_plan` idempotency test; behavior documented | [x] |

### 3. Tests & types

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| T-01 | Extend action tests with wrong-role and ownership (IDOR) branches | Medium | Low | Low | S-01 | `savePlan`/`toggleCompleted`/`saveScripture` have role + ownership tests | [x] |
| T-02 | Add Playwright E2E for 3–5 critical flows (leadership login, company login+plan, guest read-only, admin CRUD) | High | Medium | Medium | S-03 | Justified dependency; E2E green in CI | [ ] |
| T-03 | Commit generated `Database` types + annotate clients + remove casts | Medium | Low | Low | (owner runs `db:types` once) | `createClient<Database>`; `as X[]` casts removed | [ ] |

### 4. Code quality

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| C-01 | Move page-local view types into `features/<x>` | Low | Low | Low | — | `AdminCompany`/`AgendaEventData` live with their feature | [x] |
| C-02 | Extract duplicated `themeScript` constant | Low | Low | Low | B-01 | Single source; both layouts import it | [x] |

### 5. Cleanup (approved)

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| K-01 | Remove unused brand assets `logo-letters.webp`, `mini-temple-logo.jpg` | Low | Low | Low | B-01 | Files gone; gate green (no `next/image` refs) | [x] |
| K-02 | Remove `docs/internal/fsy-compass-interview-prep.md` | Low | Low | Low | B-01 | File gone | [x] |
| K-03 | Remove superseded `docs/refactor/*` (keep `DB_PROPOSALS.md`) | Low | Low | Low | — | Only `DB_PROPOSALS.md` remains; docs links still resolve | [x] |

> All removals follow the evidence rule (knip + project-wide search + not a
> framework convention + build passes) and are recoverable from git history.

### 6. Documentation (four deliverables + data dictionary)

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| D-01 | Rewrite `AGENTS.md` (first Phase 3 action) | High | Low | Low | B-01 | ~150 lines; exact commands; action recipe; security boundaries; ask-first list | [x] |
| D-02 | Create root `ARCHITECTURE.md` (merge `docs/architecture.md`, add Mermaid + data model); leave pointer | High | Medium | Low | — | Accurate diagrams + layering; `docs/architecture.md` is a short pointer | [x] |
| D-03 | Rewrite `README.md` (fresh-clone runnable; guest demo; env table; links) | High | Low | Low | — | Fresh clone works from README alone | [x] |
| D-04 | Dashboard-metric data dictionary (definition, formula, source, filters, update behavior) | Medium | Medium | Low | — | Every metric documented against real code | [x] |
| D-05 | ADR for the `authedAction` decision (and any new decision) | Medium | Low | Low | S-03 | New ADR under `docs/decisions/` | [ ] |

### 7. Observability

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| O-01 | Add `/api/health` endpoint + minimal structured server logger | Medium | Low | Low | — | Health route returns 200; logger used in critical actions (no PII) | [x] |

### 8. RAG foundation (design only)

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| R-01 | Knowledge-sources inventory + machine-readable metric/screen/chart catalog | Medium | Medium | Low | D-04 | Catalog JSON/YAML generated from the data dictionary | [x] |
| R-02 | Chunking strategy + multilingual embedding model choice | Medium | Low | Low | — | Documented strategy with hierarchy/overlap/metadata | [x] |
| R-03 | Two-path question design (handbook retrieval vs. vetted read-only tools) + permission model | High | Medium | Low | S-03 | Permission metadata attaches before retrieval; tools reuse existing guards | [x] |
| R-04 | Architecture proposal (vector store, retriever, LLM, streaming, rate limits) + pt-BR evaluation set (25–30 pairs) | Medium | Medium | Low | R-03 | Proposal + eval set committed | [x] |

### 9. Public SEO surface (owner-approved; event visibility)

> B-01 remains the historical baseline. This section is a new, explicitly
> approved scope: make the public event pages indexable without exposing the
> authenticated app.

| ID | Step | Impact | Effort | Risk | Depends | Acceptance | Status |
|---|---|---|---|---|---|---|---|
| SEO-01 | Canonical `NEXT_PUBLIC_SITE_URL`, root metadata, Open Graph image, `robots.ts`, `sitemap.ts`, `noindex` on login/app, preview `X-Robots-Tag` | High | Low | Low | — | Public head tags, sitemap and robots resolve on the production domain; private routes excluded | [x] |
| SEO-02 | Replace the `/` redirect with a public landing page (event info, features, FAQ, guest CTA) | High | Medium | Low | SEO-01 | `/` returns 200 with unique title, description, canonical and H1 | [x] |
| SEO-03 | Add `/demo`, `/planejamento-fsy` and `/sobre` with the independence disclaimer | High | Medium | Low | SEO-02 | Public, indexable, disclaimer visible on every page | [x] |
| SEO-04 | JSON-LD: Organization, WebSite, WebApplication, Event and FAQ; sitemap/robots unit tests | Medium | Low | Low | SEO-02 | Valid schema; sitemap test proves private routes never leak | [x] |
| SEO-05 | Domain + Search Console setup: `www` primary, apex 301, DNS verification, sitemap submission, request indexing | High | Low | Low | SEO-01 | Domain property verified; `/` indexed; sitemap successful | [ ] |
| SEO-06 | Off-page: GitHub/LinkedIn links, event-channel outreach, weekly GSC monitoring | Medium | Medium | Low | SEO-03 | At least 3 relevant inbound links; impressions tracked for target queries | [ ] |

---

## Done log

*(filled in during Phase 3; date, step ID, commit, and gate result per entry)*

| Date | Step | Commit | Result |
|---|---|---|---|
| — | — | — | — |

---

## Deferred / needs owner decision

- **S-02 / S-03 / S-04 reverted** — the fail-closed profile check, the
  `authedAction` wrapper, and the CSP/HSTS headers were rolled back after they
  broke login, plan saving, and client-side JS. Keep server actions as plain
  `export async function` (no higher-order-function wrapper); revisit a dev-safe
  CSP and the fail-closed check only after confirming `profiles` rows exist.

- **PostCSS advisories via `next`** — 3 build-time-only vulnerabilities remain in
  Next's bundled PostCSS; the fix requires upgrading to `next@16` (a major
  framework change). Deferred; `npm audit` now shows no runtime `zod`/`sharp`/
  `source-map-js` findings.
- **Playwright E2E (T-02)** — 3–5 critical flows (leadership login, company
  login+plan, guest read-only, admin CRUD) require adding Playwright + browser
  binaries. Deferred until the value/CI cost is confirmed; the authorization
  branches are already covered by the Vitest action tests (T-01).
- **Generated `Database` types** — owner runs `npm run db:types` once with
  `SUPABASE_PROJECT_ID`; the agent cannot connect to Supabase (read-only DB rule).
- **Company-login rate limiting / lockout** — needs a persistent strategy across
  serverless instances (DB column or Supabase Auth); delivered as a DB proposal,
  not implemented inline.
- **`schema.sql` vs migrations baseline** — no `0001`; proposal already in
  `docs/refactor/DB_PROPOSALS.md` (owner decides Supabase CLI workflow vs. keep).
- **Agenda source-of-truth triplication** (`schedule.ts` / `seed.sql` / `0004`) —
  owner decides generate-from-TS vs. accepted duplication with a drift test.
- **Reference PDFs / `.numbers` versioning** — PDF is git-ignored; `.numbers` is
  tracked. Owner decides whether to un-ignore/version.
- **RLS posture** — deny-by-default is intentional (ADR 0003); optional
  `revoke execute` on the `SECURITY DEFINER` RPCs is a proposal, not applied.
- **Pre-commit hooks / devcontainer** — only if justified; not currently planned.

## Open questions

- Confirm Supabase Auth **signups are disabled** (affects the residual S-02 risk;
  the fail-closed hardening is applied regardless).
- Confirm the company-password minimum (4→8) is an acceptable visible behavior
  change (S-05). If not, only the bcrypt-cost bump is applied.
