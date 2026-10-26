-- =============================================================
-- FSY Planner 2027 — Supabase (PostgreSQL) Schema
-- Run this entire file in the Supabase SQL Editor.
-- =============================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------
-- 1. Leadership profiles (Casal Diretor, Coordenadores e
--    Coordenadores Assistentes)
--    Tied 1:1 to Supabase Auth (auth.users)
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('DIRECTOR', 'COORDINATOR', 'ASSISTANT_COORDINATOR')),
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new Supabase Auth user signs up.
-- Default role is ASSISTANT_COORDINATOR; promote via SQL (see seed.sql / README).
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
    coalesce(new.raw_user_meta_data ->> 'role', 'ASSISTANT_COORDINATOR')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- 2. Companies (with their own custom credentials)
-- ---------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  password_hash text not null,
  scripture text not null default '',
  assistant_coordinator_male_id uuid references public.profiles(id) on delete set null,
  assistant_coordinator_female_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 3. Consultants (profile + optional company assignment)
--    consultant_name is kept as the display name used by the
--    planning UI; the structured fields power /admin → Consultores.
-- ---------------------------------------------------------------
create table if not exists public.company_consultants (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete set null,
  code text,
  first_name text,
  last_name text,
  age integer,
  sex text check (sex is null or sex in ('MALE', 'FEMALE')),
  whatsapp text,
  consultant_name text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists company_consultants_code_uk
  on public.company_consultants (code)
  where code is not null;

-- ---------------------------------------------------------------
-- 3b. Dress code per event day
-- ---------------------------------------------------------------
create table if not exists public.event_day_settings (
  date date primary key,
  dress_code text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 4. Events / activities
--    target_roles: which audience plans this event
--    e.g. {'CONSULTANTS'}, {'DIRECTOR'}, {'COORDINATOR'}, {'ASSISTANT_COORDINATOR'}
-- ---------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  location text not null,
  color_code text not null default '#7DE3F4',
  target_roles text[] not null,
  is_separated boolean not null default false,
  -- Eventos sem planejamento (ex.: jantar, preparar para dormir)
  -- aparecem apenas na agenda e não entram nas métricas de progresso.
  requires_planning boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 5. Activity planning
--    NOTE (documented extension over the PRD):
--    In addition to company planning (company_id + consultant_index),
--    a nullable profile_id allows leadership (Casal Diretor,
--    Coordenadores e Coord. Assistentes) to store their own individual
--    planning rows. Every row is either a company plan or a profile plan
--    (never both — CHECK constraint).
-- ---------------------------------------------------------------
create table if not exists public.activity_plans (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  consultant_index integer not null default 0, -- 0 = joint; 1..N = individual consultant
  planning_text text not null default '',
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint activity_plans_owner_check check (
    (company_id is not null and profile_id is null) or
    (company_id is null and profile_id is not null)
  )
);

create unique index if not exists activity_plans_company_uk
  on public.activity_plans (event_id, company_id, consultant_index)
  where company_id is not null;

create unique index if not exists activity_plans_profile_uk
  on public.activity_plans (event_id, profile_id)
  where profile_id is not null;

create index if not exists activity_plans_company_idx
  on public.activity_plans (company_id);

create index if not exists activity_plans_event_idx
  on public.activity_plans (event_id);

-- ---------------------------------------------------------------
-- 6. RPC: save_activity_plan (UPSERT — handles concurrency)
--    Called by server actions. Matches the PRD requirement of an
--    UPSERT that overwrites planning_text and refreshes updated_at.
-- ---------------------------------------------------------------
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

-- ---------------------------------------------------------------
-- 7. RPC: toggle_activity_completed (for the checkbox)
-- ---------------------------------------------------------------
create or replace function public.toggle_activity_completed(
  p_event_id uuid,
  p_company_id uuid,
  p_profile_id uuid,
  p_consultant_index int,
  p_is_completed boolean
)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if p_company_id is not null then
    update public.activity_plans
    set is_completed = p_is_completed, updated_at = now()
    where event_id = p_event_id
      and company_id = p_company_id
      and consultant_index = coalesce(p_consultant_index, 0);
  else
    update public.activity_plans
    set is_completed = p_is_completed, updated_at = now()
    where event_id = p_event_id
      and profile_id = p_profile_id
      and consultant_index = 0;
  end if;
end;
$$;

-- ---------------------------------------------------------------
-- 8. Row Level Security
--    Strategy: all data access goes through SERVER ACTIONS using the
--    service-role key (which bypasses RLS), with authorization
--    enforced in application code. The anon/authenticated keys that
--    ship to the browser therefore have NO direct read/write access
--    to the data tables.
-- ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_consultants enable row level security;
alter table public.event_day_settings enable row level security;
alter table public.events enable row level security;
alter table public.activity_plans enable row level security;

-- Only allow a signed-in leader to read their own profile row.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());
