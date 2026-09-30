import { describe, expect, it } from "vitest";

import { eventUpsertSchema } from "./schemas";

describe("eventUpsertSchema", () => {
  const base = {
    title: "Atividade",
    date: "2027-02-05",
    startTime: "08:00",
    endTime: "09:00",
    location: "Salão",
    targetRoles: ["CONSULTANTS"],
  };

  it("defaults the color and planning flags", () => {
    const parsed = eventUpsertSchema.parse(base);
    expect(parsed.colorCode).toBe("#7DE3F4");
    expect(parsed.isSeparated).toBe(false);
    expect(parsed.requiresPlanning).toBe(true);
  });

  it("rejects an invalid time format", () => {
    expect(
      eventUpsertSchema.safeParse({ ...base, startTime: "8h" }).success
    ).toBe(false);
  });

  it("rejects an empty target role list", () => {
    expect(
      eventUpsertSchema.safeParse({ ...base, targetRoles: [] }).success
    ).toBe(false);
  });
});
