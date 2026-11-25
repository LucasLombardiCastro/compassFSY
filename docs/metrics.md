# Data dictionary — dashboard metrics

Source of truth for every progress metric shown on the dashboards. Generated from
the real code in `src/features/dashboard/` and `src/features/planning/planning.ts`.
This is the input to the machine-readable metric catalog (RAG foundation).

## Progress rules

- **"No planning" excluded.** Events with `requires_planning = false` never count
  toward progress (they only appear on the agenda). Filter:
  `events.target_roles ⊇ CONSULTANTS && events.requires_planning`.
- **Joint vs separated.** A *joint* event has one slot (`consultant_index = 0`); a
  *separated* event has one slot per consultant (`consultant_index = 1..N`). A
  separated event is complete only when **every** consultant slot is complete —
  see `completedCompanyEventIds` in `src/features/planning/planning.ts`.
- **Day bucketing** uses `toDateKey` in `America/Sao_Paulo` (an event at 22:20-03:00
  belongs to its local day, not the UTC day).

## Metrics

| Metric | Screen | Definition / formula | Source | Filters | Update behavior |
|---|---|---|---|---|---|
| Company completion % | Leadership dashboard (per-company row) | `completed / total × 100`, rounded; `100` when `total = 0` | `activity_plans.is_completed`, `activity_plans.company_id`, `activity_plans.consultant_index`, `activity_plans.event_id`; `events.target_roles`, `events.requires_planning`, `events.is_separated` | `company_id = <company>`; events targeting `CONSULTANTS` with `requires_planning`; completed = all required slots | Recomputed on render; revalidated by `/dashboard` and `/agenda` writes |
| Global completion % | Leadership dashboard ("Conclusão global") | average of company completion %: `sum(pct) / count`, rounded; `0` when no companies | derived from company completion % | visible companies (assistant coordinators see only their own) | same as above |
| Per-day completion % | Company dashboard ("% do planejamento por dia") | per day key: `done / total × 100`, rounded; `0` when `total = 0` | `activity_plans.is_completed`, `activity_plans.event_id`; `events.start_time` (bucketed by `toDateKey`) | `company_id = <company>`; day = `toDateKey(start_time)` | same as above |
| Company count ("Companhias") | Leadership dashboard | number of companies in scope | `companies` | assistant coordinator: `assistant_coordinator_male_id`/`_female_id = profile` | read on render |
| Activity count ("Atividades") | Leadership dashboard | number of planning activities | `events` | `target_roles ⊇ CONSULTANTS && requires_planning` | read on render |

## Completion semantics (separated events)

`completedCompanyEventIds(companyId, events, plans, consultantCount)`:

- Joint event → complete when its single plan row has `is_completed = true`.
- Separated event → complete when a completed plan exists for every
  `consultant_index` in `1..consultantCount` (a company with zero consultants is
  treated as vacuously complete, matching `buildCompanyPlanGroups`).
