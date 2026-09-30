# Compass FSY — Technical Interview Preparation

> **Interview:** AI Engineer Intern — BCG X
> **Project:** Compass FSY | Campinas 2027 — activity planning platform
> **Role in the project:** I owned the product and technical decisions. The code was implemented with heavy AI assistance ("vibe coded"), which I will frame honestly and use as strength for an AI engineering role.

---

## 0. The 60-second elevator pitch

> "Compass FSY is a planning platform for a youth event in Campinas, Brazil, with 100+ volunteers and 600+ visitors. Fifteen companies (small groups of visitors) each have consultants who plan their own activities, while the leadership group needs to see everyone's progress in real time. I designed and shipped it end-to-end on a free tier: Next.js 15 on Vercel, Supabase Postgres for data and auth, role-based access for four user types, and a concurrency-safe save flow. It's a small domain, but the interesting engineering is in the authorization model, the data model for two kinds of planners, and making saves race-free."

That is the pitch. Everything below is the depth you can pull from when they dig.

---

## 1. Problem framing (why this project exists)

**Context.** FSY is a multi-day event. It has a hierarchy:

- **Casal Diretor** (DIRECTOR) — the top leadership couple.
- **Coordenadores** (COORDINATOR) — coordinate the whole event.
- **Coordenadores Assistentes** (ASSISTANT_COORDINATOR) — each is assigned to specific companies.
- **Companhias** (companies) — ~15 groups of visitors, each with several **consultores** (consultants). A company shares **one login**.
- **Visitantes** (600+) — the participants, not users of the app.

**The pain.** Planning lived in spreadsheets and WhatsApp. Leadership had no single source of truth and no way to see who had actually planned their activities.

**The product requirement.** Each planner writes the plan for the activities they own. Leadership sees every company's progress in real time and audits/edits where needed.

**What makes it non-trivial (the bit worth discussing in an interview):**

1. **Two completely different kinds of planners** — authenticated leadership *individuals* and anonymous-ish *shared company* accounts.
2. **One activity can be "joint" (one plan for the whole company) or "separated" (one plan per consultant).** This must be modeled without exploding the schema.
3. **Saves must be idempotent and race-free** — multiple people in the same company can hit save from different phones with flaky conference Wi-Fi.
4. **Fast, tactile UX** — volunteers on phones, so the plan editor must feel instant but not silently lose data.

---

## 2. Architecture at a glance

```
Browser
  │  httpOnly company JWT  +  Supabase Auth cookies
  ▼
middleware.ts (Edge)
  │  refreshes Supabase session, verifies company JWT, guards /dashboard /agenda /admin
  ▼
Next.js App Router
  ├── Server Components ──► service-role Supabase client ──► PostgreSQL
  └── Server Actions ──► Zod ──► role check ──► RPC / table writes ──► revalidatePath
```

**Stack:**

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui (Radix) + Lucide |
| Animation | Framer Motion + CSS keyframes |
| Data | Supabase (PostgreSQL, Auth, RLS) |
| Mutations | Server Actions + Zod |
| Sessions | `jose` (company JWT) + `bcryptjs` (shared password hash) |
| Hosting | Vercel + Supabase (free tier) |
| Backups | GitHub Actions + `pg_dump` → Cloudflare R2 |

**Data model (5 tables):**

- `profiles` — leadership users, 1:1 with Supabase Auth `auth.users`.
- `companies` — each has a shared `password_hash`, a `scripture`, and two assistant-coordinator foreign keys.
- `company_consultants` — the consultant names inside a company.
- `events` — activities with `target_roles text[]` and `is_separated boolean`.
- `activity_plans` — the plan rows. **The interesting table.**

**The `activity_plans` design (worth explaining carefully):**

```sql
company_id uuid references companies(id),
profile_id uuid references profiles(id),
consultant_index integer not null default 0, -- 0 = joint; 1..N = individual
constraint activity_plans_owner_check check (
  (company_id is not null and profile_id is null) or
  (company_id is null and profile_id is not null)
)
```

- A row is **either** a company plan **or** a leadership-individual plan, never both (enforced by `CHECK`, not by convention).
- `consultant_index` lets the *same table* hold joint plans (`0`) and per-consultant plans (`1..N`) without a second table.
- **Partial unique indexes** make writes idempotent:

```sql
create unique index activity_plans_company_uk
  on activity_plans (event_id, company_id, consultant_index)
  where company_id is not null;

create unique index activity_plans_profile_uk
  on activity_plans (event_id, profile_id)
  where profile_id is not null;
```

I chose one polymorphic table over two separate tables. **Pro:** one read path, one save RPC, leadership can see everything in one query. **Con:** the `CHECK` is load-bearing; a future developer who removes it can create orphan rows. **If I revisited it:** I'd likely keep it, because splitting into `company_plans` and `profile_plans` would duplicate the save/read logic and the union view for leadership — more code, more drift.

---

## 3. Decision-by-decision: why, alternatives, pros, cons

This is the core of the interview. For each decision, the pattern I'll use is:
**Decision → Why → Rejected alternatives → Pro → Con → What I'd do differently.**

### 3.1 Next.js 15 App Router + React 19

- **Why:** One codebase for UI, server-side reads, and mutations. Server Components let me read data close to the database and ship very little client JS. Server Actions remove the need for a separate API layer.
- **Rejected:** Remix, SvelteKit, Astro, and a Vite SPA + separate REST API.
- **Pro:** Fast to build, one deploy, data fetching and mutation colocated, great free-tier deploy story on Vercel.
- **Con:** Next.js is opinionated and **fast-moving** (App Router changed the mental model; Server Actions are still evolving). Business logic becomes Next-specific. The app cannot be reused by a mobile client without extracting a service layer.
- **Differently:** For a bigger or longer-lived product, I'd put the domain logic in framework-agnostic services and keep Next as a thin delivery layer — precisely because today the actions are coupled to `next/cache` and `next/headers`.

**Possible follow-up — "Why not a plain API?"**
> "Server Actions gave me type-safe mutations with no client fetch boilerplate and no hand-rolled auth on every endpoint. The cost is portability. I accepted that because this is a single-team, single-event app."

### 3.2 Supabase / PostgreSQL (relational data)

- **Why:** The domain is fundamentally relational (`companies → consultants`, `events → plans`). I needed real constraints, unique indexes, and a stored procedure for atomic upserts. Supabase gives managed Postgres + Auth + RLS at zero cost, and it's portable via `pg_dump`.
- **Rejected:** Firebase (NoSQL lock-in, awkward for relational reporting), Neon/PlanetScale + custom auth, Prisma + NextAuth, self-hosted Postgres.
- **Pro:** Real SQL, constraints enforce correctness at the database layer, free, and I'm not locked into a proprietary query language.
- **Con:** The **service-role key bypasses RLS**, so authorization effectively lives in application code. Free projects can pause on inactivity. And putting business logic in SQL reduces visibility (a future dev must read migrations, not just TypeScript).
- **Differently:** With more time/budget I'd push more role rules into RLS policies as a real second layer, not a backstop.

### 3.3 Two authentication paths (the decision I most want to defend)

- **Why:** There are two audiences with genuinely different needs:
  - **Leadership** are named individuals → Supabase Auth, email + password, each person identifiable.
  - **Companies** are groups sharing one device/password → creating 100+ named accounts, verifying emails, and managing resets for volunteers is operational overhead that buys nothing. They get a **bcrypt-hashed shared password** and a signed **JWT cookie** (`jose`, HS256, 30-day expiry, httpOnly, SameSite=Lax, Secure in production).
- **Rejected:** Supabase Auth for everyone; per-consultant accounts; OAuth.
- **Pro:** Simple onboarding (director sets a company password once), no email infrastructure, cheap. `jose` works on the **Edge runtime** where `jsonwebtoken` does not — that's why the session helper `lib/session.ts` is deliberately free of `next/headers` imports and is reused by middleware.
- **Con:** **Shared passwords mean no per-person attribution and no per-person revocation.** A leaked company password can't be disabled without rotating it for the whole company. There's also no email/password reset self-service.
- **Differently:** If accountability mattered more, I'd add a lightweight per-consultant login (e.g., magic link) while keeping one company workspace. For this event, the trade was deliberate: simplicity and speed over auditability.

**Anticipated follow-up — "Isn't a 30-day JWT a risk?"**
> "It's httpOnly and signed, so it can't be read or forged by JS. The real exposure is the shared-password model, not the token lifetime. Rotating a company password invalidates new logins; existing tokens expire within 30 days. I documented this as a known trade-off rather than shipping a half-built revocation system."

### 3.4 Service-role data access with RLS as a backstop

- **Why:** All reads/writes go through Server Components and Server Actions using the **service-role key** (server-only). RLS is enabled on every table but locked down so the anon/authenticated keys that ship to the browser have **no direct table access** (only `profiles_select_own`).
- **Rejected:** Encoding the complex role rules (`target_roles`, company scoping, assistant-coordinator scoping) as RLS policies.
- **Pro:** The browser literally cannot touch the tables even if someone inspects the bundle. Authorization is explicit and readable next to each action.
- **Con:** Authorization is centralized in one place (app code) — a missed check is a real bug, and RLS no longer protects against it. It also means the service-role key is a high-value secret that must never leak. A single mis-import of `createAdminClient()` into a client component would be catastrophic.
- **Differently:** I'd add a lint rule / `server-only` import guard so `createAdminClient` fails at build time if imported client-side. That's a cheap, high-value hardening.

**Anticipated follow-up — "Defense in depth?"**
> "Today RLS is a backstop, not a guard. The honest answer is that I traded depth for velocity. The mitigations are: the key never reaches the client, every action starts with `requireAdmin()` / `requireCompany()` / `getSessionUser()`, and Zod validates input."

### 3.5 Server Actions + Zod (validation and authorization at the mutation site)

- **Why:** Each mutation (`savePlan`, `upsertCompany`, `upsertEvent`, `createLeader`, `saveScripture`) parses with Zod, checks the role, then writes. `revalidatePath` refreshes server views so leadership sees fresh data.
- **Rejected:** REST route handlers, tRPC, GraphQL.
- **Pro:** Colocated validation + authorization, end-to-end TypeScript, no client-side fetch glue, automatic cache invalidation.
- **Con:** **Repetitive guard code** (every action repeats the same shape), Next-specific, and `revalidatePath` is coarse-grained (invalidates whole routes rather than surgical queries).
- **Differently:** Extract a `withAdmin(action)` / `withCompany(action)` higher-order wrapper to remove repetition and make it impossible to forget a guard. That would also make the security property testable in one place.

### 3.6 UPSERT via RPC — the concurrency decision

- **Why:** Two consultants (or the same person on two devices) can save the same plan. A naive **read-then-write** creates a lost-update race. The `save_activity_plan` Postgres function does:

```sql
insert into activity_plans (...)
values (...)
on conflict (event_id, company_id, consultant_index) where company_id is not null
do update set planning_text = excluded.planning_text, ...
```

- **Rejected:** Read-then-write in the action; relying on an ORM's upsert (no ORM here, and it would still need the partial-index match).
- **Pro:** **Atomic and idempotent.** The database decides the winner; there's no window where two writers interleave. The partial unique indexes are what make `ON CONFLICT` deterministic.
- **Con:** Business logic in **PL/pgSQL is less visible** than TypeScript and must be shipped via migrations. It can drift from the TypeScript types if not kept in sync. Testing SQL functions is more setup than unit-testing a pure function.
- **Differently:** I'd add a small integration test that hammers `save_activity_plan` concurrently and asserts a single row, so the concurrency guarantee is regression-protected.

### 3.7 Tailwind + shadcn/ui + Radix

- **Why:** I wanted full design control over a distinctive brand (custom colors, fonts, gradients) while getting accessible primitives (dialog, accordion, tabs, checkbox) for free. Radix gives keyboard/ARIA behavior; shadcn gives me the source to own.
- **Rejected:** MUI, Chakra, Mantine, Ant Design, Bootstrap.
- **Pro:** Design-token system via Tailwind config, accessible by default, no runtime CSS-in-JS cost, components are mine to edit.
- **Con:** **Verbose JSX**; shadcn copies code in and **doesn't get upgraded** with upstream fixes — maintenance is on me. Radix primitives still need styling effort to look right.
- **Differently:** Nothing major; I'd document the component ownership burden so future maintainers know updates are manual.

### 3.8 UX: explicit save flow + optimistic checkbox

- **Why:** Volunteers on phones with flaky Wi-Fi. The plan **text** uses an explicit save flow (`useActionState`) with clear states — *unsaved / saving / success* — and a dirty check (`value !== baseline`). The **"planned" checkbox** uses `useTransition` for an **optimistic** toggle because it's a single boolean and instantly reversible.
- **Rejected:** Autosave-on-keystroke everywhere (silent failures on bad Wi-Fi, no clear "saved" signal) and fully manual for everything (too many taps).
- **Pro:** The user always knows whether text is persisted; the cheap boolean still feels instant; a toast confirms success.
- **Con:** Autosave would be smoother. The split behavior (manual for text, optimistic for checkbox) is slightly inconsistent and could confuse. There's no offline queue.
- **Differently:** I'd add a debounced autosave with a visible "saved at HH:mm" indicator and a retry, especially for conference Wi-Fi. The current model is honest but not the most resilient.

### 3.9 Timezone handling at the boundary

- **Why:** Events are scheduled in `America/Sao_Paulo` (UTC-3, no DST) but stored as `timestamptz`. I convert **only at the UI boundary** in `lib/utils.ts` (`toDatetimeLocal`, `localToIso`, using `Intl` with the explicit `-03:00` offset) instead of adding a timezone library.
- **Rejected:** `date-fns-tz` / `luxon` / `moment-timezone`.
- **Pro:** Zero dependency weight; the domain is a single fixed offset, so a library is overkill.
- **Con:** **Hard-coded `-03:00`.** If Brazil reinstates DST (it hasn't since 2019) or the event moves time zones, this breaks. It's a hidden assumption.
- **Differently:** At minimum, centralize the offset in `constants.ts` (it partly is) and add a comment/test asserting the assumption. If scope ever grew, switch to a real tz library.

### 3.10 Hosting, backups, and cost

- **Why:** Vercel for zero-config Next.js deploys; Supabase free tier; a **GitHub Actions job at 03:00 UTC** that runs `pg_dump`, gzips it, and uploads to **Cloudflare R2** (10 GB free) plus a 7-day GitHub artifact.
- **Rejected:** Netlify/Cloudflare/self-host for the app; relying on Supabase's free backups.
- **Pro:** The whole thing runs at **$0**, and backups are portable plain SQL (no vendor-specific format).
- **Con:** The free tier has **no point-in-time recovery** — the backup gives a **24-hour RPO**, which only suits planning text. Restore is **manual** (decompress and run in the SQL Editor), so recovery isn't rehearsed. `pg_dump` of the whole DB is heavier than needed as data grows.
- **Differently:** With budget, enable Supabase PITR; regardless, I'd add a restore rehearsal and an alert if the nightly job fails. Right now a silently failing backup is the scariest operational risk.

### 3.11 Data fetching pattern (Server Components)

- **Why:** Pages are `dynamic = "force-dynamic"` and fetch with `Promise.all` (parallel) through the service-role client, then shape data with pure functions (`buildCompanyPlanGroups`, `buildAssistantCoordinatorGroups` in `lib/planning.ts`). No client-side data fetching, no loading waterfalls.
- **Pro:** One round trip per page, plain functions are easy to reason about and test, and leadership dashboards aggregate everything server-side.
- **Con:** `force-dynamic` means **no caching** — every navigation re-queries. Fine at this scale (~15 companies, hundreds of events/plans) but it wouldn't hold for a large tenant. It also fetches all plans and joins in JS rather than in SQL (e.g., the dashboard pulls every plan row and filters in memory).
- **Differently:** Push aggregation into SQL views/RPCs and cache per-company reads with `revalidateTag`. That's the natural next scaling step.

---

## 4. How to talk about "it was vibe coded" (this matters for BCG X)

Do **not** hide it. For an AI Engineer role, this is directly relevant experience. The framing:

> "I made all the architecture and product decisions, and I used AI to accelerate the implementation. That's exactly the workflow an AI engineer uses. But I treated the generated code as a draft, not as truth — my job was to specify it precisely, review it, and verify it against the database constraints and the security model."

Concrete things to say you did / must be able to defend:

1. **Specified before generating.** I defined the schema, roles, and save semantics first (constraints, partial unique indexes, UPSERT). AI writing code against a precise spec is far better than "build me an app."
2. **Reviewed for the dangerous parts.** Service-role key exposure, missing role checks, SQL injection (parameterized via Supabase), and the `CHECK` constraint.
3. **Verified behavior, not just compilation.** `npm run typecheck` and `npm run lint`, plus manual end-to-end flows for each role.
4. **Caught and corrected drift.** Example: the roles migration (`0002_roles_and_activity_type.sql`) migrates data *before* re-adding the constraint so the `CHECK` isn't violated — that ordering is a real correctness detail.
5. **Owned the trade-offs.** Everything in section 3 is a decision I can defend, including the ones I'd change.

**Honest limitation to volunteer (builds trust):** "The biggest gap is **automated tests**. There are none beyond typecheck/lint. For the concurrency guarantee and the authorization guards, tests are the first thing I'd add — especially since those are exactly the properties AI-generated code can get subtly wrong."

---

## 5. Likely interview questions and strong answers

**Q: Walk me through the hardest technical decision.**
> The two-planner data model and the concurrency-safe save. One `activity_plans` table holds both company plans and leadership individual plans, joint or per-consultant, using a `CHECK` for ownership and `consultant_index` for joint-vs-individual, with partial unique indexes feeding an `ON CONFLICT` UPSERT. It collapses three potential tables into one and makes saves race-free.

**Q: How do you prevent two consultants overwriting each other?**
> I don't prevent it; I make it deterministic. The UPSERT means the last write wins atomically at the row the unique index targets — there's no read-then-write window. The checkbox toggle is a separate targeted `UPDATE`.

**Q: How is authorization enforced?**
> Every Server Action starts with `getSessionUser()` or `requireAdmin()`/`requireCompany()`. For plans specifically, I additionally check that the user's role is in the event's `target_roles` before writing. RLS is enabled but locked down; the browser keys can't read tables directly.

**Q: What's the biggest security risk?**
> The service-role key. It bypasses RLS, so if it ever reached the client or a log, the whole database is exposed. It's server-only and never bundled, but I'd add a `server-only` import guard as a build-time safety net.

**Q: How would you scale this to 100 events or multiple organizations?**
> Move aggregation into SQL (views/RPCs) instead of pulling all rows and joining in JS; replace `force-dynamic` with tag-based caching; add multi-tenancy with an `org_id` and real RLS policies; and paginate. The current design is optimized for one small event, not a multi-tenant SaaS.

**Q: Why not use Supabase Auth for everyone?**
> Company accounts are shared by design — volunteers don't need personal accounts. Creating and verifying 100+ accounts and handling resets is operational cost with no product benefit for a one-off event. The trade is accountability, which I documented.

**Q: What would you change if you started over?**
> Three things: framework-agnostic domain services so actions aren't Next-coupled; automated tests for concurrency and authorization; and better resilience for the plan editor (debounced autosave + offline retry). And I'd add a silent-backup-failure alert.

**Q: How do you handle time zones?**
> Store `timestamptz`, convert at the UI boundary with `Intl` using an explicit `-03:00`. No timezone dependency because the domain is a single fixed offset. The risk is the hard-coded offset if DST returns.

**Q: Why not use Firebase?**
> The data is relational with real integrity requirements — foreign keys, partial unique indexes, a CHECK constraint, and a stored UPSERT. NoSQL would push all of that into application code. Postgres enforces correctness where it belongs.

**Q: What did AI help with, and where did it fall short?**
> It was excellent for UI scaffolding, CRUD boilerplate, and translating a spec into TypeScript/SQL. It needed careful review for authorization ordering, the migration's constraint/data ordering, and anything security-sensitive. Its most dangerous failure mode is plausible-looking code that's subtly wrong — so verification, not generation, was the real work.

---

## 6. AI/ML angles to bring up (relevant for BCG X)

The product is planning text written by volunteers. Natural, **responsible** AI extensions

1. **Semantic search / dedup over plans.** Embed plan text and let leadership find similar activities or spot duplicate plans across companies. Classic RAG-lite.
2. **Plan quality assistant.** An LLM that drafts a suggested plan from event title/location/company, with a human always editing. Human-in-the-loop.
3. **Progress summarization.** Summarize "who hasn't planned what" in natural language for the director couple, grounded strictly in structured data to avoid hallucination.
4. **Anomaly/consistency checks.** Flag plans that reference the wrong location or time, or a separated activity planned as joint.
5. **Evaluation mindset.** Any of the above needs an eval set — volunteer-written plans with human labels — plus precision/recall or a rubric-based LLM judge. I'd treat prompt versions like code and measure before shipping.

**How to connect to my background:** "This project taught me the failure modes of AI-generated code at a small scale — plausible but subtly wrong. That's the same core problem as unreliable LLM outputs, and it's why I care about grounding, evals, and human review. That's the muscle I want to build at BCG X."

---

## 7. Quick-reference cheat sheet

**Numbers:** 100+ volunteers, 600+ visitors, ~15 companies, 4 role types, 5 tables, 2 auth paths, ~$0/month, 24h RPO backup.

**Tables:** `profiles`, `companies`, `company_consultants`, `events`, `activity_plans`.

**Key files to reference if asked:**
- `supabase/schema.sql` — schema, RPCs, RLS.
- `lib/auth.ts` / `lib/session.ts` — session resolution and edge-safe JWT.
- `middleware.ts` — route guard + session refresh.
- `app/actions/plans.ts` — role check + UPSERT.
- `lib/planning.ts` — pure aggregation functions.
- `lib/utils.ts` — timezone boundary.
- `.github/workflows/backup.yml` — nightly `pg_dump` → R2.

**Three sentences to remember if you get nervous:**
1. "I owned the decisions; AI accelerated the implementation, and I verified it."
2. "The hard parts were the two-planner data model, the authorization model, and race-free saves."
3. "I can name exactly what I'd change: tests, decoupled services, and autosave resilience."

---

## 8. Whiteboardable summary (if they ask you to draw it)

```
   [ Phone / Browser ]
            │  httpOnly JWT + Supabase Auth cookies
            ▼
   ┌──────────────────────────────┐
   │   middleware.ts (Edge)       │  verify company JWT, refresh Supabase session
   └──────────────────────────────┘
            │
            ▼
   ┌──────────────────────────────┐        ┌───────────────────────────┐
   │  Next.js Server Components   │──read─►│                           │
   │  + Server Actions            │        │   Supabase / PostgreSQL    │
   │  Zod → role check → RPC      │──write►│   RLS locked as backstop   │
   └──────────────────────────────┘        │   service-role key server  │
            │                              └───────────────────────────┘
            │ revalidatePath
            ▼
      fresh server-rendered views
```

---

## 9. One thing to practice out loud

Rehearse the **UPSERT + partial unique index** explanation and the **two auth paths** explanation until they're fluent. Those are the two places where a strong candidate separates from someone who just "used a framework." Everything else you can reason about live; those two should be automatic.
