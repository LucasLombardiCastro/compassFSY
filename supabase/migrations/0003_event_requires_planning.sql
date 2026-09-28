-- =============================================================
-- FSY Planner 2027 — Migration 0003
-- Eventos que NÃO exigem planejamento (ex.: "Jantar", "Preparar
-- para dormir"). Eles aparecem na agenda, mas não têm caixa de
-- texto de planejamento e não contam nas métricas de progresso.
-- Rode este arquivo NO SQL EDITOR do Supabase.
-- =============================================================

alter table public.events
  add column if not exists requires_planning boolean not null default true;
