# AGENTS.md

Conventions for working in this repository. Keep changes small, verify with the
quality gate, and never change product behavior unless the task says so.

## Commands

```bash
npm run dev            # dev server
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run lint:fix
npm run format         # prettier --write .
npm run format:check
npm run test           # vitest run
npm run knip           # unused files/exports/deps
npm run build
```

**Definition of done for any change:** `typecheck`, `lint`, `format:check`,
`test`, `knip` and `build` all pass locally.

## Structure

Feature-based under `src/`. See [docs/architecture.md](docs/architecture.md) for
the layering rules and [docs/database.md](docs/database.md) for the data model.

- `src/app/` — routing only: thin pages, layouts, error boundaries.
- `src/features/<domain>/` — `actions.ts`, `schemas.ts`, `components/`, domain logic.
- `src/components/{ui,layout,shared}/` — shadcn primitives, app chrome, generic visuals.
- `src/lib/` — supabase clients, env, utils, constants, action-result.

## Conventions

- Files/folders `kebab-case`; components `PascalCase`; named exports (default only
  for Next route files); identifiers in **English**; UI copy stays in Portuguese.
- TypeScript strict; no `any`, no `@ts-ignore`, no unexplained `!`, no
  `eslint-disable` without a reason.
- Server components by default; add `"use client"` only for state/effects/handlers,
  as low in the tree as possible.
- Server actions: authenticate → validate with Zod → operate → `revalidatePath` →
  return `FormState`. Never trust `FormData`.
- One Supabase client factory per environment; the service-role client is
  `server-only` and must never reach the browser.
- No `console.log` (warn/error only via the linter's allowance); no commented-out
  code, no stub TODOs.
- Reuse design tokens from `globals.css`/Tailwind; avoid raw hex values and
  arbitrary `[…]` values.
- Lists use stable keys; inputs have labels; icon-only buttons have `aria-label`.

## Standard server action skeleton

```ts
"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "@/lib/action-result";
import { createThingSchema } from "./schemas";

export async function createThing(input: unknown): Promise<FormState> {
  const staff = await requireAdmin();
  if (!staff) return { error: "Acesso restrito aos admins." };

  const parsed = createThingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("things").insert(parsed.data);
  if (error) return { error: "Não foi possível salvar." };

  revalidatePath("/admin");
  return { success: "Salvo com sucesso!" };
}
```

## Database

- Treat the database as **read-only**: never run SQL, edit applied migrations or
  connect to Supabase from an agent. Propose changes in
  `docs/refactor/DB_PROPOSALS.md`.
- Migrations are immutable once applied; new ones are
  `YYYYMMDDHHMMSS_short_description.sql`.

## Security

- Never commit or print secrets, keys or cookies.
- Guest sessions must stay structurally unable to write.
- Do not commit to `main`; work on a branch and use Conventional Commits.
