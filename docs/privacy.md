# Privacy and LGPD notes

The public policy is rendered at `/privacidade` (`src/app/privacidade/page.tsx`).
This file records the implementation details for maintainers.

## Data inventory

| Data | Where | Purpose | Notes |
|---|---|---|---|
| Leader name and email | Supabase Auth + `profiles.full_name` | Authentication and display | Email lives in `auth.users`; not exposed to other users |
| Consultant first/last name, age, sex | `company_consultants` | Company roster and assignment | No phone, CPF or documents |
| Company name, scripture, plans | `companies`, `activity_plans` | Event planning | Visible to the authorized company/leadership |
| Session cookies | Browser | Authentication | HttpOnly, Secure in production, SameSite=Lax |

WhatsApp was removed from the application and is scheduled for removal from the
database by `supabase/migrations/20261202_remove_whatsapp.sql`.

## Retention

Data is kept while needed for the event and applicable legal obligations. After
the event, administrators should review and delete or anonymize unnecessary
records. Backups follow the retention of their private destination.

## Rights

Requests should be sent to **lucaslombardicastro@gmail.com**. Verify the identity
of the requester before changing or deleting records.

## Processors

- Supabase — database and authentication.
- Vercel — hosting and logs.
- GitHub — source code and CI (no production personal data should be stored in
  issues, artifacts or test fixtures).

Confirm region, data-processing agreements and international-transfer safeguards
with the providers before production use.

## Incidents

Follow `docs/operations/incident-response.md`. Do not publish personal data in an
incident report.
