import { describe, expect, it } from "vitest";

import { AGENDA_LOCATION, AGENDA_SCHEDULE } from "@/features/agenda/schedule";

describe("AGENDA_SCHEDULE", () => {
  it("is a non-empty list of events", () => {
    expect(AGENDA_SCHEDULE.length).toBeGreaterThan(0);
  });

  it("keeps every event well-formed", () => {
    for (const event of AGENDA_SCHEDULE) {
      expect(event.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(event.start).toMatch(/^\d{2}:\d{2}$/);
      expect(event.end).toMatch(/^\d{2}:\d{2}$/);
      expect(event.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(event.roles.length).toBeGreaterThan(0);
      expect(event.title.length).toBeGreaterThan(0);
    }
  });

  it("starts with dinner on the first day and ends with participant departure", () => {
    expect(AGENDA_SCHEDULE[0]?.title).toBe("Jantar");
    expect(AGENDA_SCHEDULE.at(-1)?.title).toBe("Saída dos Participantes");
  });

  it("exposes a shared default location", () => {
    expect(AGENDA_LOCATION).toBe("A definir");
  });
});
