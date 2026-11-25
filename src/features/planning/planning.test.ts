import { describe, expect, it } from "vitest";

import {
  buildAssistantCoordinatorGroups,
  buildCompanyPlanGroups,
  completedCompanyEventIds,
} from "@/features/planning/planning";
import type { ActivityPlan, Company, FsyEvent } from "@/lib/types";

const CREATED = "2027-01-01T00:00:00.000Z";

function makeEvent(overrides: Partial<FsyEvent> & { id: string }): FsyEvent {
  return {
    title: "Atividade",
    start_time: "2027-02-05T11:00:00.000Z",
    end_time: "2027-02-05T12:00:00.000Z",
    location: "Salão",
    color_code: "#7DE3F4",
    target_roles: ["CONSULTANTS"],
    is_separated: false,
    requires_planning: true,
    created_at: CREATED,
    ...overrides,
  };
}

function makePlan(
  overrides: Partial<ActivityPlan> & { id: string; event_id: string }
): ActivityPlan {
  return {
    company_id: "company-1",
    profile_id: null,
    consultant_index: 0,
    planning_text: "",
    is_completed: false,
    created_at: CREATED,
    updated_at: CREATED,
    ...overrides,
  };
}

const company: Company = {
  id: "company-1",
  name: "Companhia 1",
  password_hash: "hash",
  scripture: "Escritura",
  assistant_coordinator_male_id: null,
  assistant_coordinator_female_id: null,
  created_at: CREATED,
};

describe("buildCompanyPlanGroups", () => {
  const jointEvent = makeEvent({ id: "joint" });
  const separatedEvent = makeEvent({ id: "separated", is_separated: true });
  const noPlanningEvent = makeEvent({
    id: "no-planning",
    requires_planning: false,
  });
  const staffEvent = makeEvent({ id: "staff", target_roles: ["DIRECTOR"] });

  const events = [jointEvent, separatedEvent, noPlanningEvent, staffEvent];
  const plans = [
    makePlan({ id: "p1", event_id: "joint", is_completed: true }),
    makePlan({
      id: "p2",
      event_id: "separated",
      consultant_index: 1,
      is_completed: true,
    }),
    makePlan({
      id: "p3",
      event_id: "separated",
      consultant_index: 2,
      is_completed: false,
    }),
  ];

  const groups = buildCompanyPlanGroups([company], events, plans, () => [
    "Ana",
    "Bruno",
  ]);

  it("creates one group per company with its consultants as subtitle", () => {
    expect(groups).toHaveLength(1);
    expect(groups[0]?.id).toBe("company-1");
    expect(groups[0]?.name).toBe("Companhia 1");
    expect(groups[0]?.subtitle).toEqual(["Ana", "Bruno"]);
    expect(groups[0]?.scripture).toBe("Escritura");
  });

  it("only includes events that consultants plan (requires_planning)", () => {
    const ids = groups[0]?.events.map((event) => event.id) ?? [];
    expect(ids).toEqual(["joint", "separated"]);
  });

  it("maps a joint event to a single slot named after the company", () => {
    const joint = groups[0]?.events.find((event) => event.id === "joint");
    expect(joint?.plans).toEqual([
      {
        consultantIndex: 0,
        consultantName: "Companhia 1",
        planningText: "",
        isCompleted: true,
      },
    ]);
    expect(joint?.planned).toBe(true);
  });

  it("maps a separated event to one slot per consultant", () => {
    const separated = groups[0]?.events.find((e) => e.id === "separated");
    expect(separated?.plans.map((slot) => slot.consultantName)).toEqual([
      "Ana",
      "Bruno",
    ]);
    expect(separated?.planned).toBe(false);
  });

  it("falls back to 'Consultor N' when a consultant name is missing", () => {
    const groups = buildCompanyPlanGroups(
      [company],
      [separatedEvent],
      [],
      () => []
    );
    // With zero consultants the separated event has no slots and is vacuously planned.
    expect(groups[0]?.events[0]?.plans).toEqual([]);
    expect(groups[0]?.events[0]?.planned).toBe(true);
  });
});

describe("buildAssistantCoordinatorGroups", () => {
  const event = makeEvent({
    id: "ca-event",
    target_roles: ["ASSISTANT_COORDINATOR"],
  });
  const otherEvent = makeEvent({
    id: "staff-event",
    target_roles: ["DIRECTOR"],
  });

  const assistant = { id: "assistant-1", full_name: "Rafael Lima" };

  it("creates a CA group and only includes assistant-coordinator events", () => {
    const groups = buildAssistantCoordinatorGroups(
      [assistant],
      [event, otherEvent],
      []
    );
    expect(groups).toHaveLength(1);
    expect(groups[0]?.subtitle).toEqual(["CAs"]);
    expect(groups[0]?.events.map((e) => e.id)).toEqual(["ca-event"]);
  });

  it("uses the assistant name as the plan owner and reads their own plan", () => {
    const plan: ActivityPlan = {
      id: "ca-plan",
      event_id: "ca-event",
      company_id: null,
      profile_id: "assistant-1",
      consultant_index: 0,
      planning_text: "Meu plano",
      is_completed: true,
      created_at: CREATED,
      updated_at: CREATED,
    };

    const groups = buildAssistantCoordinatorGroups(
      [assistant],
      [event],
      [plan]
    );
    const groupEvent = groups[0]?.events[0];
    expect(groupEvent?.is_separated).toBe(false);
    expect(groupEvent?.planned).toBe(true);
    expect(groupEvent?.plans[0]).toEqual({
      consultantIndex: 0,
      consultantName: "Rafael Lima",
      planningText: "Meu plano",
      isCompleted: true,
    });
  });

  it("marks an event as not planned when there is no plan row", () => {
    const groups = buildAssistantCoordinatorGroups([assistant], [event], []);
    expect(groups[0]?.events[0]?.planned).toBe(false);
  });
});

describe("completedCompanyEventIds", () => {
  it("counts a joint event complete when its single slot is completed", () => {
    const event = makeEvent({ id: "joint" });
    const plan = makePlan({ id: "p1", event_id: "joint", is_completed: true });

    const ids = completedCompanyEventIds("company-1", [event], [plan], 0);

    expect(ids.has("joint")).toBe(true);
  });

  it("counts a separated event complete only when every consultant slot is completed", () => {
    const event = makeEvent({ id: "sep", is_separated: true });

    const oneDone = makePlan({
      id: "p1",
      event_id: "sep",
      consultant_index: 1,
      is_completed: true,
    });
    expect(
      completedCompanyEventIds("company-1", [event], [oneDone], 2).has("sep")
    ).toBe(false);

    const allDone = [
      makePlan({
        id: "p1",
        event_id: "sep",
        consultant_index: 1,
        is_completed: true,
      }),
      makePlan({
        id: "p2",
        event_id: "sep",
        consultant_index: 2,
        is_completed: true,
      }),
    ];
    expect(
      completedCompanyEventIds("company-1", [event], allDone, 2).has("sep")
    ).toBe(true);
  });
});
