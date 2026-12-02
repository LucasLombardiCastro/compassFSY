-- =============================================================
-- Harden profile creation
--
-- Never trust a role supplied in auth.users.raw_user_meta_data. Public
-- sign-ups must not be able to grant themselves DIRECTOR/COORDINATOR.
-- Leadership roles are assigned explicitly by the admin action after
-- the account is created.
-- =============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    'ASSISTANT_COORDINATOR'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
