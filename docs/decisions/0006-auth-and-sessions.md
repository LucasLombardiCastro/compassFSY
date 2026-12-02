# 6. Authentication and session model

- **Status:** accepted
- **Context:** the app serves three very different audiences: leadership
  (Supabase Auth), companies (a shared password per company) and portfolio
  visitors (read-only guest mode). They must not leak into each other.
- **Decision:**
  - Leadership uses Supabase Auth. `getSessionUser()` resolves the `profiles`
    row and **fails closed** when the row is missing or invalid.
  - Company sessions are signed with `jose` (HS256, issuer/audience, 7-day
    lifetime) and stored in an HttpOnly, SameSite=Lax cookie.
  - Guest sessions are a signed cookie carrying only the `GUEST` role.
  - Every login clears the previous session type; every mutation short-circuits
    guests before any database access.
  - A DIRECTOR can manage every leadership role; a COORDINATOR can manage only
    assistant coordinators.
- **Consequences:** rotating `SESSION_SECRET` invalidates company/guest sessions;
  Supabase Auth sessions are independent. A Supabase Auth user without a profile
  gets no access.
