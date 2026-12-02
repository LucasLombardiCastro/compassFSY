import { describe, expect, it } from "vitest";

import { leaderCreateSchema, leaderUpdateSchema } from "./schemas";

const UUID = "11111111-1111-4111-8111-111111111111";

describe("leader schemas", () => {
  it("creates with a role and a 12+ character password", () => {
    expect(
      leaderCreateSchema.safeParse({
        fullName: "Maria Silva",
        email: "maria@example.com",
        password: "abcdefghijkl",
        role: "COORDINATOR",
      }).success
    ).toBe(true);
  });

  it("rejects an unknown role", () => {
    expect(
      leaderCreateSchema.safeParse({
        fullName: "Maria Silva",
        email: "maria@example.com",
        password: "abcdefghijkl",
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
