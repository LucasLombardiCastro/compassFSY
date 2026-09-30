import { describe, expect, it } from "vitest";

import { savePlanSchema } from "./schemas";

const UUID = "11111111-1111-4111-8111-111111111111";

describe("savePlanSchema", () => {
  it("coerces the consultant index and defaults isCompleted to '0'", () => {
    const parsed = savePlanSchema.parse({
      eventId: UUID,
      consultantIndex: "2",
      planningText: "plan",
    });
    expect(parsed.consultantIndex).toBe(2);
    expect(parsed.isCompleted).toBe("0");
  });

  it("rejects an out-of-range index", () => {
    expect(
      savePlanSchema.safeParse({
        eventId: UUID,
        consultantIndex: 51,
        planningText: "",
      }).success
    ).toBe(false);
  });
});
