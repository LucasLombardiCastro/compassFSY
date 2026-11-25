-- =============================================================
-- FSY Planner 2027 — Migration: consultant profiles + dress code
-- Adds the data needed by the Consultores admin page and the
-- per-day "Roupa" field shown on the agenda.
-- Rode este arquivo NO SQL EDITOR do Supabase.
-- =============================================================

-- ---------------------------------------------------------------
-- 1. Consultants: structured profile on top of the existing table
--    (the planning indexes already reference company_consultants).
-- ---------------------------------------------------------------
alter table public.company_consultants
  add column if not exists code text,
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists age integer,
  add column if not exists sex text,
  add column if not exists whatsapp text;

-- A consultant may exist before being assigned to a company.
alter table public.company_consultants
  alter column company_id drop not null;

-- Keep the consultant when its company is deleted.
alter table public.company_consultants
  drop constraint if exists company_consultants_company_id_fkey;
alter table public.company_consultants
  add constraint company_consultants_company_id_fkey
  foreign key (company_id) references public.companies(id) on delete set null;

-- Backfill legacy rows created with only consultant_name.
update public.company_consultants
set first_name = coalesce(first_name, split_part(trim(consultant_name), ' ', 1)),
    last_name = coalesce(
      last_name,
      (regexp_match(trim(consultant_name), '(\S+)$'))[1]
    ),
    whatsapp = coalesce(whatsapp, '')
where first_name is null or last_name is null or whatsapp is null;

update public.company_consultants
set sex = case
  when lower(coalesce(first_name, '')) ~ 'a$' then 'FEMALE'
  else 'MALE'
end
where sex is null;

with ranked as (
  select
    id,
    upper(
      left(coalesce(first_name, 'X'), 1) ||
      left(coalesce(last_name, first_name, 'X'), 1)
    ) as prefix,
    row_number() over (
      partition by upper(
        left(coalesce(first_name, 'X'), 1) ||
        left(coalesce(last_name, first_name, 'X'), 1)
      )
      order by created_at, id
    ) as seq
  from public.company_consultants
  where code is null
)
update public.company_consultants c
set code = ranked.prefix || ranked.seq
from ranked
where c.id = ranked.id;

create unique index if not exists company_consultants_code_uk
  on public.company_consultants (code)
  where code is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'company_consultants_sex_check'
  ) then
    alter table public.company_consultants
      add constraint company_consultants_sex_check
      check (sex is null or sex in ('MALE', 'FEMALE'));
  end if;
end
$$;

-- ---------------------------------------------------------------
-- 2. Dress code per event day
-- ---------------------------------------------------------------
create table if not exists public.event_day_settings (
  date date primary key,
  dress_code text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.event_day_settings enable row level security;

insert into public.event_day_settings (date, dress_code)
values
  ('2027-02-05', 'Roupa Casual'),
  ('2027-02-06', 'Camiseta de Equipe FSY'),
  ('2027-02-07', 'Roupa de Domingo'),
  ('2027-02-08', 'Camiseta de Equipe FSY'),
  ('2027-02-09', 'Camiseta de Equipe FSY e roupa de Domingo'),
  ('2027-02-10', 'Camiseta de Equipe FSY')
on conflict (date) do nothing;
