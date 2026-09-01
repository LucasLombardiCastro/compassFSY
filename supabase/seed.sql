-- =============================================================
-- FSY Planner 2027 — Seed data (optional, safe to run)
-- Run AFTER schema.sql in the Supabase SQL Editor.
-- =============================================================

-- Promote an existing auth user to DIRECTOR (Casal Diretor), replacing the UUID:
-- update public.profiles set role = 'DIRECTOR' where id = '00000000-0000-0000-0000-000000000000';
-- Other valid roles: 'COORDINATOR' (Coordenador) and 'ASSISTANT_COORDINATOR' (Coord. Assistente).

-- Sample companies (passwords below are PLACEHOLDERS — create real
-- companies from the /admin panel so the password is hashed with
-- bcryptjs by the server action. The literal below is just a
-- bcrypt hash of the word "senha123").
insert into public.companies (name, password_hash, scripture)
values
  ('Companhia 1', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5C0l3QxqYh3vK8B5Z2PjNf9L0v1J2', ''),
  ('Companhia 2', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5C0l3QxqYh3vK8B5Z2PjNf9L0v1J2', ''),
  ('Companhia 3', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5C0l3QxqYh3vK8B5Z2PjNf9L0v1J2', '')
on conflict (name) do nothing;

-- Sample consultants
insert into public.company_consultants (company_id, consultant_name)
select c.id, n.name
from public.companies c
cross join (values ('Consultor(a) 1'), ('Consultor(a) 2')) as n(name)
where c.name in ('Companhia 1', 'Companhia 2', 'Companhia 3')
on conflict do nothing;

-- Sample event week (05/Fev/2027 .. 10/Fev/2027)
insert into public.events (title, start_time, end_time, location, color_code, target_roles, is_separated)
values
  ('Devoção Matinal', '2027-02-05 08:00-03', '2027-02-05 09:00-03', 'Capela Principal', '#7DE3F4', array['CONSULTANTS'], false),
  ('Estudo das Escrituras', '2027-02-05 09:30-03', '2027-02-05 10:30-03', 'Salas de Aula', '#6DB344', array['CONSULTANTS'], true),
  ('Atividade Recreativa', '2027-02-05 14:00-03', '2027-02-05 17:00-03', 'Quadra', '#F68D2E', array['CONSULTANTS'], false),
  ('Reunião de Liderança', '2027-02-05 19:00-03', '2027-02-05 20:30-03', 'Sala de Conselho', '#E10F54', array['DIRECTOR','COORDINATOR','ASSISTANT_COORDINATOR'], false)
on conflict do nothing;
