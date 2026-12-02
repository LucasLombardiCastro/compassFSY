import { describe, expect, it } from "vitest";

import {
  changePasswordSchema,
  companyLoginSchema,
  leadershipLoginSchema,
} from "./schemas";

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

describe("changePasswordSchema", () => {
  it("accepts a matching new password with at least 12 characters", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "old-secret-123",
        newPassword: "new-secret-123",
        confirmPassword: "new-secret-123",
      }).success
    ).toBe(true);
  });

  it("rejects a short or mismatched new password", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "old-secret-123",
        newPassword: "short",
        confirmPassword: "short",
      }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: "old-secret-123",
        newPassword: "new-secret-123",
        confirmPassword: "different",
      }).success
    ).toBe(false);
  });

  it("rejects reusing the current password", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "same-secret-123",
        newPassword: "same-secret-123",
        confirmPassword: "same-secret-123",
      }).success
    ).toBe(false);
  });
});
