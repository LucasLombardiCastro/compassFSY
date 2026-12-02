import { describe, expect, it } from "vitest";

import { companyUpsertSchema } from "./schemas";

const CONSULTANT_ID = "cccc0000-0000-4000-8000-000000000001";

describe("companyUpsertSchema", () => {
  it("accepts a new company with a password and consultants", () => {
    const parsed = companyUpsertSchema.parse({
      name: "Companhia 1",
      password: "123456789012",
      consultantIds: [CONSULTANT_ID],
    });
    expect(parsed.consultantIds).toEqual([CONSULTANT_ID]);
  });

  it("defaults the consultant list to empty", () => {
    const parsed = companyUpsertSchema.parse({ name: "Companhia 1" });
    expect(parsed.consultantIds).toEqual([]);
  });

  it("rejects invalid consultant ids", () => {
    expect(
      companyUpsertSchema.safeParse({
        name: "Companhia 1",
        consultantIds: ["not-a-uuid"],
      }).success
    ).toBe(false);
  });

  it("rejects names shorter than two characters", () => {
    expect(companyUpsertSchema.safeParse({ name: "A" }).success).toBe(false);
  });
});
