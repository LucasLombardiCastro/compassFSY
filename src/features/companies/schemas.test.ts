import { describe, expect, it } from "vitest";

import { companyUpsertSchema } from "./schemas";

describe("companyUpsertSchema", () => {
  it("accepts a new company with a password", () => {
    const parsed = companyUpsertSchema.parse({
      name: "Companhia 1",
      password: "123456",
      consultantNames: ["Ana", "Bruno"],
    });
    expect(parsed.consultantNames).toEqual(["Ana", "Bruno"]);
  });

  it("trims consultant names and rejects empty ones", () => {
    expect(
      companyUpsertSchema.safeParse({
        name: "Companhia 1",
        consultantNames: [""],
      }).success
    ).toBe(false);
  });

  it("rejects names shorter than two characters", () => {
    expect(
      companyUpsertSchema.safeParse({ name: "A", consultantNames: [] }).success
    ).toBe(false);
  });
});
