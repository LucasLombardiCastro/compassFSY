# 5. Testing strategy

- **Status:** accepted
- **Context:** the project started with no safety net before a structural refactor.
- **Decision:** use Vitest. Write characterization/unit tests for pure domain logic
  (`planning`, `agenda/schedule`, schemas, `utils`) and targeted tests for server
  action authorization branches with mocks. Test behaviour and edge cases, not
  implementation details. Aim for meaningful coverage of domain logic rather than a
  global number. CI runs the full quality gate on every PR.
- **Consequences:** component tests are added only for high-value components;
  the test suite stays fast and deterministic (fixed `TZ=America/Sao_Paulo`).
