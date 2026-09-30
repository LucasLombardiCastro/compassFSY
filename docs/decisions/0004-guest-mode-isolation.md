# 4. Guest mode isolation

- **Status:** accepted
- **Context:** portfolio visitors should explore the whole app without an account
  and without any risk of mutating data.
- **Decision:** a signed `GUEST` cookie grants read-only access. Pages branch on
  the session and render in-memory mock rows (`features/guest/guest-data.ts`), and
  every server action checks `isGuestUser()` first, returning a friendly message
  without touching the database.
- **Consequences:** guest safety is structural, not dependent on UI. Mock data must
  stay shaped like the database tables.
