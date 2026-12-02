# Smoke checklist

Run before merging a risky change and after every deploy.

## Public

- [ ] `/` renders, title/description/canonical are correct.
- [ ] `/sobre` and `/privacidade` render and the footer links work.
- [ ] `robots.txt` and `sitemap.xml` return 200 and exclude private routes.
- [ ] `/login` is `noindex` and lists companies.

## Company

- [ ] Company login works and the previous session type is cleared.
- [ ] Dashboard and agenda load.
- [ ] Saving a plan updates the UI and survives a refresh.
- [ ] Logout returns to `/login`.

## Leadership

- [ ] Leadership login works.
- [ ] Dashboard shows the expected companies.
- [ ] `/admin` loads; a coordinator cannot edit a director.
- [ ] Creating/updating a leader validates the password policy.
- [ ] Logout returns to `/login`.

## Guest

- [ ] Guest login opens the demo.
- [ ] Dashboard/agenda/admin render mock data.
- [ ] A write action returns the guest message and does not persist.
- [ ] No handbook content is exposed in the guest bundle.

## Operations

- [ ] `/api/health` returns 200 without authentication.
- [ ] No `password_hash` appears in the browser/RSC payload.
- [ ] No secret, dump or real personal data is staged.
