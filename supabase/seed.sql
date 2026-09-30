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

-- Full FSY Campinas 2027 agenda (05/Fev .. 10/Fev).
-- Joint planning per company; "Sem Planejamento" activities only appear on the agenda.
delete from public.events;

insert into public.events
  (title, start_time, end_time, location, color_code, target_roles, is_separated, requires_planning)
values
  ('Jantar', '2027-02-05 18:00:00-03', '2027-02-05 19:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Mensagem do Casal Diretor da Sessão', '2027-02-05 19:15:00-03', '2027-02-05 20:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Reuniões CA''s e Consultores / Consultores e Adjuntos', '2027-02-05 20:30:00-03', '2027-02-05 21:30:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Reunião Casal Diretor da Sessão e Coordenadores', '2027-02-05 20:30:00-03', '2027-02-05 21:30:00-03', 'A definir', '#6DB344', array['DIRECTOR', 'ASSISTANT_COORDINATOR'], false, true),
  ('Reunião de Oração dos Coordenadores - CA''s', '2027-02-05 21:35:00-03', '2027-02-05 21:55:00-03', 'A definir', '#7DE3F4', array['COORDINATOR', 'ASSISTANT_COORDINATOR'], false, true),
  ('Staff deve se recolher', '2027-02-05 22:00:00-03', '2027-02-05 22:30:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Desjejum da Equipe', '2027-02-06 07:00:00-03', '2027-02-06 08:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião Coordenadores - CA''s', '2027-02-06 08:00:00-03', '2027-02-06 08:20:00-03', 'A definir', '#6DB344', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Reunião Administrativa', '2027-02-06 08:30:00-03', '2027-02-06 09:15:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Preparação para o Check-in', '2027-02-06 09:15:00-03', '2027-02-06 10:45:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Check-in & Almoço', '2027-02-06 11:00:00-03', '2027-02-06 13:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Atividade "Conheça seu Consultor"', '2027-02-06 13:15:00-03', '2027-02-06 14:00:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "Conheça sua Companhia"', '2027-02-06 14:15:00-03', '2027-02-06 15:25:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Orientação', '2027-02-06 15:40:00-03', '2027-02-06 16:25:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Tempo Livre', '2027-02-06 16:30:00-03', '2027-02-06 16:50:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Brincadeiras da Noite no Lar', '2027-02-06 17:00:00-03', '2027-02-06 17:50:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Aula da Noite no Lar', '2027-02-06 18:00:00-03', '2027-02-06 18:50:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Jantar', '2027-02-06 19:00:00-03', '2027-02-06 20:35:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Refletir e Analisar"', '2027-02-06 20:45:00-03', '2027-02-06 21:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Contagem / Higiene pessoal / Hora do Silêncio e Estudo pessoal', '2027-02-06 21:15:00-03', '2027-02-06 22:00:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Apagar as luzes', '2027-02-06 22:10:00-03', '2027-02-06 22:40:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião de Oração dos Coordenadores - CA''s', '2027-02-06 22:20:00-03', '2027-02-06 22:50:00-03', 'A definir', '#7DE3F4', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Staff deve se recolher', '2027-02-06 23:00:00-03', '2027-02-06 23:30:00-03', 'A definir', '#6DB344', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Acordar e Se preparar para o dia', '2027-02-07 07:00:00-03', '2027-02-07 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião dos CA''s - Consultores', '2027-02-07 07:45:00-03', '2027-02-07 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Devocional Matutino dos Participantes', '2027-02-07 08:00:00-03', '2027-02-07 08:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Desjejum', '2027-02-07 08:15:00-03', '2027-02-07 09:15:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Reunião Sacramental"', '2027-02-07 09:30:00-03', '2027-02-07 10:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Vem e Segue-me" (Escola Dominical)', '2027-02-07 10:40:00-03', '2027-02-07 11:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Tempo livre', '2027-02-07 11:30:00-03', '2027-02-07 12:30:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Almoço/Ensaio do "Programa Musical"', '2027-02-07 12:30:00-03', '2027-02-07 14:30:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Atividade "Compartilhar o Evangelho"', '2027-02-07 14:30:00-03', '2027-02-07 15:30:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "Força dos Jovens"', '2027-02-07 15:40:00-03', '2027-02-07 16:40:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Tempo Livre', '2027-02-07 16:50:00-03', '2027-02-07 17:50:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Devocional com o Setenta/Presidente de Estaca', '2027-02-07 18:00:00-03', '2027-02-07 18:50:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Jantar', '2027-02-07 19:00:00-03', '2027-02-07 20:30:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Refletir e Analisar"', '2027-02-07 20:40:00-03', '2027-02-07 21:10:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Contagem / Higiene pessoal / Hora do Silêncio e Estudo pessoal', '2027-02-07 21:20:00-03', '2027-02-07 22:00:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Apagar as luzes', '2027-02-07 22:10:00-03', '2027-02-07 22:40:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião de Oração dos Coordenadores - CA''s', '2027-02-07 22:20:00-03', '2027-02-07 22:50:00-03', 'A definir', '#7DE3F4', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Staff deve se recolher', '2027-02-07 23:00:00-03', '2027-02-07 23:30:00-03', 'A definir', '#6DB344', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Acordar e Se preparar para o dia', '2027-02-08 07:00:00-03', '2027-02-08 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião do CA''s - Consultores', '2027-02-08 07:45:00-03', '2027-02-08 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Devocional Matutino dos Participantes', '2027-02-08 08:00:00-03', '2027-02-08 08:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Desjejum', '2027-02-08 08:15:00-03', '2027-02-08 09:15:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Preparação de faixas e gritos de guerra de torcidas', '2027-02-08 09:25:00-03', '2027-02-08 09:55:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Manhã de "Jogos e Gritos de Guerras de Torcidas"', '2027-02-08 10:10:00-03', '2027-02-08 11:20:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Estudo do “Vem e Segue-me”', '2027-02-08 11:35:00-03', '2027-02-08 12:25:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Almoço', '2027-02-08 12:30:00-03', '2027-02-08 13:50:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Ensaio do "Programa Musical" / Tempo livre para os jovens não envolvidos no ensaio', '2027-02-08 12:30:00-03', '2027-02-08 13:50:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Ensaio para o "Show de Variedades"/ Tempo livre para os jovens não envolvidos no ensaio', '2027-02-08 12:30:00-03', '2027-02-08 13:50:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Serão Vespertino do Casal Diretor "Educação e Autossuficiência"', '2027-02-08 14:00:00-03', '2027-02-08 14:50:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade “História da Família - Family Search"', '2027-02-08 15:00:00-03', '2027-02-08 15:50:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "FSY Humano"', '2027-02-08 16:00:00-03', '2027-02-08 16:40:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Orientações para o baile, tomar banho e se arrumar para o baile', '2027-02-08 16:50:00-03', '2027-02-08 17:50:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Jantar', '2027-02-08 18:00:00-03', '2027-02-08 19:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Baile" + Lanche 30 minutos finais', '2027-02-08 19:00:00-03', '2027-02-08 21:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Refletir e Analisar"', '2027-02-08 21:15:00-03', '2027-02-08 21:45:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Contagem / Higiene pessoal / Hora do Silêncio e Estudo pessoal', '2027-02-08 21:45:00-03', '2027-02-08 22:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Apagar as luzes', '2027-02-08 22:30:00-03', '2027-02-08 23:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião de Oração dos Coordenadores - CA''s', '2027-02-08 22:40:00-03', '2027-02-08 23:00:00-03', 'A definir', '#7DE3F4', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Staff deve se recolher', '2027-02-08 23:00:00-03', '2027-02-08 23:30:00-03', 'A definir', '#6DB344', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Acordar e Se preparar para o dia', '2027-02-09 07:00:00-03', '2027-02-09 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Reunião do CA''s - Consultores', '2027-02-09 07:45:00-03', '2027-02-09 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Devocional Matutino dos Participantes', '2027-02-09 08:00:00-03', '2027-02-09 08:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Desjejum', '2027-02-09 08:15:00-03', '2027-02-09 09:15:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Estudo do "Vem e Segue-me"', '2027-02-09 09:25:00-03', '2027-02-09 10:00:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Ensaio Geral para o "Show de Variedades" /Tempo Livre para os jovens não envolvidos no ensaio', '2027-02-09 10:10:00-03', '2027-02-09 11:10:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Atividade "Show de Variedades"', '2027-02-09 11:20:00-03', '2027-02-09 12:40:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Almoço', '2027-02-09 12:50:00-03', '2027-02-09 14:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Serão Vespertino do Casal Diretor (Rapazes)', '2027-02-09 14:00:00-03', '2027-02-09 15:00:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "A Família:  Proclamação ao Mundo" (Rapazes)', '2027-02-09 15:20:00-03', '2027-02-09 16:20:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "A Família:  Proclamação ao Mundo" (Moças)', '2027-02-09 14:00:00-03', '2027-02-09 15:00:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Serão Vespertino do Casal Diretor (Moças)', '2027-02-09 15:20:00-03', '2027-02-09 16:20:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Ensaio Geral do "Programa Musical" / Tempo Livre para os jovens não envolvidos no ensaio', '2027-02-09 16:30:00-03', '2027-02-09 17:50:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Jantar', '2027-02-09 18:00:00-03', '2027-02-09 19:00:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('"Programa Musical" e "Devocional" - Casal Diretor', '2027-02-09 19:10:00-03', '2027-02-09 20:20:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Convite a Reverência para Prestar Testemunho e  "Reuniões de Testemunhos"', '2027-02-09 20:30:00-03', '2027-02-09 21:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('"Refletir e Analisar"', '2027-02-09 21:40:00-03', '2027-02-09 22:00:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Contagem / Higiene pessoal / Hora do Silêncio e Estudo pessoal', '2027-02-09 22:00:00-03', '2027-02-09 22:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Apagar as luzes', '2027-02-09 22:40:00-03', '2027-02-09 23:10:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião de Oração do Coordenadores - CA''s', '2027-02-09 22:50:00-03', '2027-02-09 23:00:00-03', 'A definir', '#7DE3F4', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Staff deve se recolher', '2027-02-09 23:10:00-03', '2027-02-09 23:40:00-03', 'A definir', '#6DB344', array['ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Acordar e Se preparar para o dia', '2027-02-10 07:00:00-03', '2027-02-10 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Reunião do CA''s - Consultor', '2027-02-10 07:45:00-03', '2027-02-10 08:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Devocional Matutino dos Participantes / Preparação "O que vou Levar para Casa"', '2027-02-10 08:00:00-03', '2027-02-10 08:15:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Desjejum', '2027-02-10 08:20:00-03', '2027-02-10 09:20:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Atividade "Conecte-se"', '2027-02-10 09:30:00-03', '2027-02-10 10:10:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Apresentação de Slides', '2027-02-10 10:25:00-03', '2027-02-10 10:40:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Atividade "O Que Vou Levar para Casa"', '2027-02-10 10:40:00-03', '2027-02-10 11:40:00-03', 'A definir', '#E10F54', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('"Refletir e Analisar em Companhia"', '2027-02-10 11:50:00-03', '2027-02-10 12:30:00-03', 'A definir', '#7DE3F4', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true),
  ('Almoço/ Arrumar as Malas', '2027-02-10 12:30:00-03', '2027-02-10 13:40:00-03', 'A definir', '#F68D2E', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, false),
  ('Saída dos Participantes', '2027-02-10 14:00:00-03', '2027-02-10 15:00:00-03', 'A definir', '#6DB344', array['CONSULTANTS', 'ASSISTANT_COORDINATOR', 'COORDINATOR', 'DIRECTOR'], false, true);
