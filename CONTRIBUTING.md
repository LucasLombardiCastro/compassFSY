# Contributing

Thanks for helping improve Compass FSY.

## Before you start

- Read `ARCHITECTURE.md`, `AGENTS.md` and the ADRs in `docs/decisions/`.
- Open an issue for behavior changes or larger refactors.
- Never commit real consultant/leader data, `.env` files, database dumps or the
  internal manual.

## Setup

```bash
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

See the README for the Supabase and environment setup.

## Branch and commits

Use short branches:

- `feat/...`
- `fix/...`
- `security/...`
- `docs/...`
- `chore/...`

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat(agenda): add day filter
fix(auth): clear the previous session on login
docs: update the backup runbook
```

## Quality gate

Every change must pass locally:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run knip
npm run build
```

## Server actions

Keep mutations in `features/<domain>/actions.ts` as plain `export async function`
declarations. Do not wrap them in higher-order functions: Next.js
`useActionState` expects the exported action itself.

Order inside every action:

1. guest short-circuit;
2. auth/role guard;
3. Zod validation;
4. server-side write with ownership from the session;
5. precise `revalidatePath`;
6. return `FormState`.

## Database changes

The database is read-only for automated agents. Propose SQL in
`docs/refactor/DB_PROPOSALS.md`; a human reviews and executes it after a verified
backup. Never run destructive SQL from a PR.

## Pull requests

- Keep PRs small and focused.
- Explain the problem, the change and how you validated it.
- Include screenshots for UI changes.
- Confirm no secrets or personal data are included.
