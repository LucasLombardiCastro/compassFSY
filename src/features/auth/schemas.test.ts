import { describe, expect, it } from "vitest";

import { companyLoginSchema, leadershipLoginSchema } from "./schemas";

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
