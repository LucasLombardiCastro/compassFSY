import { describe, expect, it } from "vitest";

import { consultantAssignmentSchema, consultantUpsertSchema } from "./schemas";

const base = {
  firstName: "Ana",
  lastName: "Souza",
  age: "22",
  sex: "FEMALE",
  whatsapp: "(11) 99999-9999",
};

describe("consultantUpsertSchema", () => {
  it("normalizes the WhatsApp number", () => {
    const parsed = consultantUpsertSchema.parse(base);
    expect(parsed.whatsapp).toBe("5511999999999");
    expect(parsed.age).toBe(22);
  });

  it("accepts an empty company assignment", () => {
    const parsed = consultantUpsertSchema.parse({ ...base, companyId: null });
    expect(parsed.companyId).toBeNull();
  });

  it("rejects short names", () => {
    expect(
      consultantUpsertSchema.safeParse({ ...base, firstName: "A" }).success
    ).toBe(false);
  });

  it("rejects an invalid age", () => {
    expect(
      consultantUpsertSchema.safeParse({ ...base, age: "12" }).success
    ).toBe(false);
  });

  it("rejects an invalid WhatsApp number", () => {
    expect(
      consultantUpsertSchema.safeParse({ ...base, whatsapp: "123" }).success
    ).toBe(false);
  });
});

describe("consultantAssignmentSchema", () => {
  const consultantId = "cccc0000-0000-4000-8000-000000000001";
  const companyId = "c0000000-0000-4000-8000-000000000001";

  it("accepts a company assignment", () => {
    expect(
      consultantAssignmentSchema.safeParse({ consultantId, companyId }).success
    ).toBe(true);
  });

  it("accepts removing the assignment", () => {
    expect(
      consultantAssignmentSchema.safeParse({ consultantId, companyId: null })
        .success
    ).toBe(true);
  });

  it("rejects invalid ids", () => {
    expect(
      consultantAssignmentSchema.safeParse({
        consultantId: "nope",
        companyId,
      }).success
    ).toBe(false);
  });
});
