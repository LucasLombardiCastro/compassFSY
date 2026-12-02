# Incident response

1. **Contain**: revoke the affected credential, disable the workflow or roll back
   the deployment.
2. **Preserve evidence**: keep relevant Vercel/Supabase/GitHub logs; do not paste
   personal data into public issues.
3. **Assess**: identify which data and users were affected.
4. **Notify**: inform the project owner and, when legally required, the affected
   data subjects and the ANPD.
5. **Recover**: rotate secrets, restore from a verified backup if needed, and
   monitor for recurrence.
6. **Learn**: document the root cause and add a regression test or control.

Useful actions:

- Supabase: revoke/rotate API keys and database password; review Auth logs.
- Vercel: roll back the deployment; review function logs.
- GitHub: revoke PATs, review Actions runs and secret-scanning alerts.
- Sessions: rotating `SESSION_SECRET` invalidates company/guest sessions.
