# 1. Feature-based structure under `src/`

- **Status:** accepted
- **Context:** the app grew from a flat `app/` + `components/` + `lib/` layout;
  related code (actions, validation, UI, domain logic) was scattered.
- **Decision:** organise by domain under `src/features/<name>/` (actions,
  schemas, components, logic), keep routing in `src/app/` and truly generic code
  in `src/components/{ui,layout,shared}` and `src/lib`. Enforce the import layering
  from `docs/architecture.md`.
- **Consequences:** a feature is found in one place; cross-feature imports must go
  through public files. Moving code is mechanical because imports use the `@/`
  alias.
