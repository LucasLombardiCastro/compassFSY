# 3. Service-role data access with RLS as a backstop

- **Status:** accepted
- **Context:** role rules are complex (companies, leadership, CAs, guests) and the
  free tier should stay simple to operate.
- **Decision:** all reads/writes go through server code using the service-role
  client (`lib/supabase/admin.ts`, `server-only`, bypasses RLS). RLS stays enabled
  but locked down so browser keys cannot reach the data. Authorization lives in
  application guards (`requireAdmin`, `requireCompany`, `getSessionUser`).
- **Consequences:** RLS is a safety net rather than the primary guard, and the
  service key must never reach the browser. Adding browser-side Data API access
  later would require writing real policies.
