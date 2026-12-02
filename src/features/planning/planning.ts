import type { ActivityPlan, CompanySummary, FsyEvent } from "@/lib/types";

interface PlanSlot {
  consultantIndex: number;
  consultantName: string;
  planningText: string;
  isCompleted: boolean;
}

export interface PlanEvent {
  id: string;
  title: string;
  start_time: string;
  location: string;
  color_code: string;
  is_separated: boolean;
  planned: boolean;
  plans: PlanSlot[];
}

export interface PlanGroup {
  id: string;
  name: string;
  subtitle: string[];
  scripture?: string;
  events: PlanEvent[];
}

export function buildCompanyPlanGroups(
  companies: CompanySummary[],
  events: FsyEvent[],
  plans: ActivityPlan[],
  consultantsByCompany: (companyId: string) => string[]
): PlanGroup[] {
  const companyEvents = events.filter(
    (e) => e.target_roles.includes("CONSULTANTS") && e.requires_planning
  );

  return companies.map((company) => {
    const consultants = consultantsByCompany(company.id);
    const companyPlans = plans.filter((p) => p.company_id === company.id);

    return {
      id: company.id,
      name: company.name,
      subtitle: consultants,
      scripture: company.scripture,
      events: companyEvents.map((e) => {
        const indices = e.is_separated ? consultants.map((_, i) => i + 1) : [0];
        const slots: PlanSlot[] = indices.map((idx) => {
          const plan = companyPlans.find(
            (p) => p.event_id === e.id && p.consultant_index === idx
          );
          return {
            consultantIndex: idx,
            consultantName:
              idx === 0
                ? company.name
                : (consultants[idx - 1] ?? `Consultor ${idx}`),
            planningText: plan?.planning_text ?? "",
            isCompleted: plan?.is_completed ?? false,
          };
        });

        return {
          id: e.id,
          title: e.title,
          start_time: e.start_time,
          location: e.location,
          color_code: e.color_code,
          is_separated: e.is_separated,
          planned: slots.every((s) => s.isCompleted),
          plans: slots,
        };
      }),
    };
  });
}

export function buildAssistantCoordinatorGroups(
  assistants: { id: string; full_name: string }[],
  events: FsyEvent[],
  plans: ActivityPlan[]
): PlanGroup[] {
  const assistantEvents = events.filter(
    (e) =>
      e.target_roles.includes("ASSISTANT_COORDINATOR") && e.requires_planning
  );

  return assistants.map((a) => {
    const ownPlans = plans.filter((p) => p.profile_id === a.id);

    return {
      id: a.id,
      name: a.full_name,
      subtitle: ["CAs"],
      events: assistantEvents.map((e) => {
        const plan = ownPlans.find((p) => p.event_id === e.id);
        return {
          id: e.id,
          title: e.title,
          start_time: e.start_time,
          location: e.location,
          color_code: e.color_code,
          is_separated: false,
          planned: plan?.is_completed ?? false,
          plans: [
            {
              consultantIndex: 0,
              consultantName: a.full_name,
              planningText: plan?.planning_text ?? "",
              isCompleted: plan?.is_completed ?? false,
            },
          ],
        };
      }),
    };
  });
}

/**
 * Which of a company's planning events are fully complete. A joint event is
 * complete when its single slot is completed; a separated event is complete only
 * when every consultant slot is completed — matching `buildCompanyPlanGroups`
 * (`planned = slots.every(...)`).
 */
export function completedCompanyEventIds(
  companyId: string,
  events: FsyEvent[],
  plans: ActivityPlan[],
  consultantCount: number
): Set<string> {
  const companyPlans = plans.filter((p) => p.company_id === companyId);
  const completed = new Set<string>();

  for (const event of events) {
    const eventPlans = companyPlans.filter((p) => p.event_id === event.id);
    const done = event.is_separated
      ? Array.from({ length: consultantCount }, (_, i) => i + 1).every((idx) =>
          eventPlans.some((p) => p.consultant_index === idx && p.is_completed)
        )
      : eventPlans.some((p) => p.is_completed);
    if (done) completed.add(event.id);
  }

  return completed;
}
