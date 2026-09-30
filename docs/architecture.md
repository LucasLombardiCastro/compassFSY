# Architecture

## Layers

```
app/        routing only (thin pages, layouts, error boundaries)
features/   one folder per domain: actions, schemas, components, domain logic
components/ ui (shadcn), layout (shell/header), shared (brand/visual)
lib/        cross-cutting: supabase clients, env, utils, constants, action-result
types/      generated Supabase database types
```

Import rules (keep them acyclic):

- `app` may import from `features`, `components`, `lib`.
- `features/x` may import from `components/*`, `lib`, `types`, and its own files.
  Cross-feature use goes through the other feature's public files (`actions.ts`,
  `schemas.ts`); avoid reaching into `features/y/components`.
- `components/ui` imports nothing from `features` or `app`.
- `lib` imports nothing from `features`, `components` or `app`.

## Request flow

```
Browser → middleware.ts (session refresh + route guard)
        → app/…/page.tsx (server component, reads data)
        → features/*/components/* (presentational + interactive leaves)
        → features/*/actions.ts (server action: auth → validate → write)
        → lib/supabase/* → PostgreSQL
        → revalidatePath(...)
```

Pages fetch data with the server Supabase client and render feature components.
Client components are small interactive leaves (`"use client"` pushed down).

## Auth & sessions

- **Leadership** uses Supabase Auth (email/password). `getSessionUser()` in
  `features/auth/session.ts` resolves the `profiles` row (role included).
- **Companies** share one bcrypt-hashed password; on login the server signs a
  `jose` JWT stored in an httpOnly cookie (`features/auth/session-token.ts`).
- **Guests** get a signed `GUEST` cookie; every write action short-circuits.
- Guards: `requireAdmin()` (DIRECTOR/COORDINATOR) and `requireCompany()`.
  They are called **inside every action**, not only in middleware.

Data access always uses the service-role client (`lib/supabase/admin.ts`), which is
`server-only` and bypasses RLS. RLS is a backstop; see
[docs/refactor/DB_PROPOSALS.md](refactor/DB_PROPOSALS.md).

## Guest mode

`features/guest/guest-data.ts` returns in-memory rows shaped like the database
tables. Pages branch on `getSessionUser()` and feed those rows to the same
transform/UI code. Every server action checks `isGuestUser()` first and returns
`GUEST_MODE_MESSAGE` without touching the database, so a guest can never write.

## Server actions

Every action follows the same skeleton:

1. `"use server"` at the top of `features/<x>/actions.ts`.
2. Authenticate/authorize first (`getSessionUser` / `requireAdmin` /
   `requireCompany`), including the guest short-circuit.
3. Validate input with the feature's Zod schema (`safeParse`); never trust
   `FormData`.
4. Perform the operation with the server Supabase client.
5. `revalidatePath` precisely.
6. Return `FormState` (`{ error?, success? }` from `lib/action-result.ts`).

## Adding a feature

1. Create `src/features/<name>/` with `actions.ts`, `schemas.ts` and
   `components/` as needed.
2. Add a route under `src/app/(app)/<name>/page.tsx` that fetches data and renders
   the feature components; export `metadata`.
3. Add the action to `actions.ts` following the skeleton above and reuse
   `FormState`.
4. Add tests next to the logic (`*.test.ts`); add a Zod schema test for new input.
5. Run the quality gate: `typecheck · lint · format:check · test · knip · build`.
