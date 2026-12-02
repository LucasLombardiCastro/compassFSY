-- =============================================================
-- Remove the unused WhatsApp column.
--
-- Run only after the application version without WhatsApp is deployed and a
-- fresh manual backup exists. This operation is irreversible.
-- =============================================================

alter table public.company_consultants
  drop column if exists whatsapp;
