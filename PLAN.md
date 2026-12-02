# Roadmap

This is the public roadmap for Compass FSY. Completed security hardening is
recorded in `CHANGELOG.md`; implementation details live in the ADRs.

## Next

- [ ] Add Playwright E2E for the critical flows (login, planning, guest write
      short-circuit, admin role boundaries).
- [ ] Generate and commit Supabase `Database` types; remove remaining casts.
- [ ] Re-enable automatic backups with a private destination and no public
      workflow artifact.
- [ ] Add Lighthouse/axe checks to CI.
- [ ] Optional: error tracking and uptime alerts.

## Later

- [ ] Improve the agenda export and print layout.
- [ ] Add accessibility regression tests.
- [ ] Evaluate a private handbook storage strategy that keeps the public bundle
      small.
- [ ] Document a restore drill schedule.

## Non-goals

- No browser-side Supabase client.
- No public API layer beyond the health endpoint.
- No test-coverage inflation; behavior over implementation (ADR 0005).
