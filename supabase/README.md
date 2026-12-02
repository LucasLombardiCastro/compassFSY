# Supabase setup

## New project

1. Create the project in the Supabase dashboard.
2. Run [`schema.sql`](schema.sql) once in the SQL editor.
3. Optionally, for local/demo data only, run [`seed.sql`](seed.sql). It deletes
   existing events and creates placeholder companies; **never run it in
   production**.
4. Disable public sign-ups in Auth settings, require email confirmation, and set
   the password policy you want.
5. Create leadership users manually and promote the intended director via SQL if
   needed.
6. Configure the application environment variables from `.env.example`.

## Existing project

Migrations are incremental and live in [`migrations/`](migrations/). Apply them in
filename order. The baseline `schema.sql` represents a fresh project; the
migrations cover changes made after the first deployment.

Notable recent migrations:

- `20261202_harden_handle_new_user.sql` — new profiles always start as
  `ASSISTANT_COORDINATOR`; roles from auth metadata are ignored.
- `20261202_remove_whatsapp.sql` — drops the unused WhatsApp column. Run only
  after deploying the app version without WhatsApp and after a verified backup.

## Service role

The app uses the service-role key only on the server. Never put it in a
`NEXT_PUBLIC_*` variable or expose it to the browser. The anon key is public by
design; RLS remains enabled with no broad read policies.
