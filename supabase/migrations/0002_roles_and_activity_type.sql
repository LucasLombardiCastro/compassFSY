-- =============================================================
-- FSY Planner 2027 — Migration 0002
-- Novo modelo de papéis + tipo de atividade
-- Rode este arquivo NO SQL EDITOR se você já tinha aplicado o
-- schema.sql antigo (antes desta mudança).
-- =============================================================

-- 1. Novos papéis de liderança
--    (migra os dados ANTES de recriar a constraint, para não violá-la)
alter table public.profiles
  drop constraint if exists profiles_role_check;

-- Migra os papéis existentes (STAFF -> DIRECTOR)
update public.profiles set role = 'DIRECTOR' where role = 'STAFF';

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('DIRECTOR', 'COORDINATOR', 'ASSISTANT_COORDINATOR'));

-- 2. Migra os valores de target_roles nos eventos
update public.events
  set target_roles = array_replace(target_roles, 'COMPANY', 'CONSULTANTS')
  where 'COMPANY' = any(target_roles);

update public.events
  set target_roles = array_replace(target_roles, 'STAFF', 'DIRECTOR')
  where 'STAFF' = any(target_roles);

-- 3. Garante a função RPC atualizada (idempotente)
create or replace function public.save_activity_plan(
  p_event_id uuid,
  p_company_id uuid,
  p_profile_id uuid,
  p_consultant_index int,
  p_planning_text text,
  p_is_completed boolean
)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if p_company_id is not null then
    insert into public.activity_plans
      (event_id, company_id, consultant_index, planning_text, is_completed)
    values
      (p_event_id, p_company_id, coalesce(p_consultant_index, 0), p_planning_text, coalesce(p_is_completed, false))
    on conflict (event_id, company_id, consultant_index) where company_id is not null
    do update set
      planning_text = excluded.planning_text,
      is_completed = excluded.is_completed,
      updated_at = now();
  else
    insert into public.activity_plans
      (event_id, profile_id, consultant_index, planning_text, is_completed)
    values
      (p_event_id, p_profile_id, 0, p_planning_text, coalesce(p_is_completed, false))
    on conflict (event_id, profile_id) where profile_id is not null
    do update set
      planning_text = excluded.planning_text,
      is_completed = excluded.is_completed,
      updated_at = now();
  end if;
end;
$$;

-- 4. (Opcional) Ajusta a cor padrão dos eventos para a nova paleta
alter table public.events
  alter column color_code set default '#7DE3F4';
