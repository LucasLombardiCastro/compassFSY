import { describe, expect, it } from "vitest";

import {
  assignCoordinatorSchema,
  companyLoginSchema,
  companyUpsertSchema,
  eventUpsertSchema,
  leaderCreateSchema,
  leadershipLoginSchema,
  leaderUpdateSchema,
  savePlanSchema,
  saveScriptureSchema,
} from "@/lib/validations";

const UUID = "11111111-1111-4111-8111-111111111111";

describe("companyLoginSchema", () => {
  it("accepts a valid payload", () => {
    expect(
      companyLoginSchema.safeParse({ companyId: UUID, password: "1234" })
        .success
    ).toBe(true);
  });

  it("requires a uuid and a non-empty password", () => {
    expect(
      companyLoginSchema.safeParse({ companyId: "nope", password: "" }).success
    ).toBe(false);
  });
});

describe("leadershipLoginSchema", () => {
  it("accepts an email and password", () => {
    expect(
      leadershipLoginSchema.safeParse({
        email: "leader@example.com",
        password: "secret",
      }).success
    ).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(
      leadershipLoginSchema.safeParse({ email: "x", password: "secret" })
        .success
    ).toBe(false);
  });
});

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

describe("saveScriptureSchema", () => {
  it("accepts an empty scripture", () => {
    expect(
      saveScriptureSchema.safeParse({ companyId: UUID, scripture: "" }).success
    ).toBe(true);
  });
});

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

describe("leader schemas", () => {
  it("creates with a role and a 6+ character password", () => {
    expect(
      leaderCreateSchema.safeParse({
        fullName: "Maria Silva",
        email: "maria@example.com",
        password: "abcdef",
        role: "COORDINATOR",
      }).success
    ).toBe(true);
  });

  it("rejects an unknown role", () => {
    expect(
      leaderCreateSchema.safeParse({
        fullName: "Maria Silva",
        email: "maria@example.com",
        password: "abcdef",
        role: "STAFF",
      }).success
    ).toBe(false);
  });

  it("updates without a password", () => {
    expect(
      leaderUpdateSchema.safeParse({
        id: UUID,
        fullName: "Maria Silva",
        role: "DIRECTOR",
      }).success
    ).toBe(true);
  });
});

describe("assignCoordinatorSchema", () => {
  it("accepts null coordinators", () => {
    expect(
      assignCoordinatorSchema.safeParse({
        companyId: UUID,
        assistantCoordinatorMaleId: null,
        assistantCoordinatorFemaleId: null,
      }).success
    ).toBe(true);
  });
});
