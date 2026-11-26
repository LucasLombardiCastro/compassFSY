# AGENTS.md

Instructions for AI coding agents working in this repository. Read this file
first, then `ARCHITECTURE.md`, `docs/`, and the ADRs in `docs/decisions/`.

## Project overview

Compass FSY is a Next.js 15 (App Router) + React 19 + TypeScript web app that
coordinates activity planning for FSY 2027 (Campinas, Brazil): ~100 volunteers and
650+ participants organised into companies led by consultant pairs. Leadership
tracks each company's progress in real time, and a read-only guest mode doubles as
a public portfolio demo. Data lives in Supabase (Postgres + Auth); mutations are
Server Actions validated with Zod; sessions are one of three models (Supabase Auth,
company JWT, guest cookie).

## Commands

```bash
npm ci                        # install (do not edit package-lock.json by hand)
npm run dev                   # dev server (http://localhost:3000)
npm run build                 # production build
npm run start                 # serve the production build

# Quality gate — run all six before any change is "done"
npm run typecheck             # tsc --noEmit
npm run lint                  # eslint .
npm run format:check          # prettier --check .
npm run test                  # vitest run
npm run knip                  # unused files/exports/deps
npm run build

npm run lint:fix              # eslint --fix
npm run format                # prettier --write .
npm run test:watch            # vitest in watch mode

# Handbook fidelity (needs Manual_Equipe.pdf locally; it is gitignored)
npm run handbook:snapshot     # PDF -> .handbook/manual-snapshot.json (local)
npm run handbook:content      # snapshot + source map -> generated-content.ts
npm run handbook:manifest     # snapshot + source map -> fidelity-manifest.json
npm run handbook:audit        # explain handbook fidelity failures

npm run db:types              # regenerate src/types/database.ts (needs SUPABASE_PROJECT_ID)
npx vitest run <path/to.test.ts>   # run a single test file
```

## Architecture rules

Feature-based under `src/`. See `ARCHITECTURE.md` for layering and
`docs/database.md` for the data model.

- `src/app/` — routing only: thin pages, layouts, error boundaries.
- `src/features/<domain>/` — `actions.ts`, `schemas.ts`, `components/`, domain logic.
- `src/components/{ui,layout,shared}/` — shadcn primitives, app chrome, generic visuals.
- `src/lib/` — supabase clients, env, utils, constants, action-result.

Import layering is acyclic: `app` → `features`/`components`/`lib`; a feature may
import only another feature's public files (`actions.ts`, `schemas.ts`);
`components/ui` and `lib` import nothing from `features` or `app`. New code goes
into the feature that owns it, not into `lib/` or `app/`.

## Server Action recipe (mandatory order)

Every mutation in `features/<x>/actions.ts` follows this exact order:

1. Guest short-circuit (`isGuestUser()` → return `GUEST_MODE_MESSAGE`).
2. Auth guard (`requireAdmin()` / `requireCompany()` / `getSessionUser()`).
3. Zod `safeParse` with the feature schema — never trust `FormData`.
4. Operate through the server Supabase client (ownership from the session, never
   from input IDs).
5. `revalidatePath` precisely.
6. Return `FormState` (`{ error?, success? }` from `lib/action-result.ts`).

> Keep these as `export async function` declarations. Do **not** wrap them in a
> higher-order function — Next.js `useActionState` server actions break when the
> exported action is the result of a wrapper call.

Minimal real example (from `src/features/agenda/actions.ts`):

```ts
"use server";

import { revalidatePath } from "next/cache";

import { dressCodeSchema } from "@/features/agenda/schemas";
import { isGuestUser, requireAdmin } from "@/features/auth/session";
import type { FormState } from "@/lib/action-result";
import { GUEST_MODE_MESSAGE } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export async function saveDressCode(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  if (await isGuestUser()) return { success: GUEST_MODE_MESSAGE };

  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = dressCodeSchema.safeParse({
    date: formData.get("date"),
    dressCode: formData.get("dressCode") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("event_day_settings").upsert(
    {
      date: parsed.data.date,
      dress_code: parsed.data.dressCode,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "date" }
  );
  if (error) return { error: "Não foi possível salvar a roupa do dia." };

  revalidatePath("/agenda");
  return { success: "Roupa do dia atualizada!" };
}
```

## Security boundaries

- The service-role client (`lib/supabase/admin.ts`) is `server-only`; it must
  never reach the browser. Only `NEXT_PUBLIC_*` values are exposed.
- Guest mode is structural: a signed `GUEST` cookie; every action short-circuits
  before any write. Never weaken it or remove the check.
- Ownership is derived from the session, never from client input (no trusting an
  ID passed in the payload to decide *whose* row to touch).
- Never commit or print secrets, keys, or cookies.

## Conventions

- Files/folders `kebab-case`; components `PascalCase`; named exports (default only
  for Next route files); identifiers in English; UI copy stays in pt-BR.
- TypeScript strict: no `any`, no `@ts-ignore`, no unexplained `!`, no
  `eslint-disable` without a reason.
- Server components by default; add `"use client"` only for state/effects/handlers,
  as low in the tree as possible.
- No `console.log` (warn/error only); no commented-out code; no stub TODOs.
- Reuse design tokens from `globals.css`/Tailwind; avoid raw hex and arbitrary `[…]`.
- Lists use stable keys; inputs have labels; icon-only buttons have `aria-label`.

## Testing

Behaviour over implementation (ADR 0005). Pin `TZ=America/Sao_Paulo` (already set
in `vitest.config.mts`); keep tests deterministic. Write characterization/unit
tests for pure domain logic and targeted authorization-branch tests for actions.
Do not chase a global coverage number.

Handbook content is generated, not hand-edited. `fidelity.test.ts` compares every
activity, role, block, list depth and page reference with the committed hash
manifest. If it fails, fix `src/features/agenda/handbook/fidelity/source-map.ts`
or the extractor, then run the four `handbook:*` commands and review the diff.
Never edit `generated-content.ts` or `fidelity-manifest.json` by hand.

## Do / Don't

- Do keep changes small, atomic, reversible; one concern per step.
- Do run the six-command gate after every change.
- Don't change visible behavior unless it is a confirmed bug (flag it first).
- Don't mix cleanup with functional changes in the same commit.

## Ask first (never do without approval)

- Database changes: the DB is read-only for agents — propose SQL in
  `docs/refactor/DB_PROPOSALS.md`, never run it.
- New runtime dependencies (justify benefit, size, maintenance, license).
- Deleting or moving files, data, or migrations.
- Reversing an ADR (write a new proposed ADR with evidence instead).

## Definition of done

`npm run typecheck && npm run lint && npm run format:check && npm run test && npm run knip && npm run build`
all pass locally, and CI runs the same gate.

## Pointers

- `ARCHITECTURE.md` — system map and layering.
- `docs/database.md` — data model; `docs/decisions/` — ADRs.
- `PLAN.md` — roadmap and execution tracker.
