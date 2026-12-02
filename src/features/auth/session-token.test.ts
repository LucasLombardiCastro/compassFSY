import { describe, expect, it } from "vitest";

import {
  signCompanySession,
  signGuestSession,
  verifyCompanySession,
  verifyGuestSession,
} from "@/features/auth/session-token";

describe("company session token", () => {
  it("round-trips the company payload", async () => {
    const token = await signCompanySession({
      sub: "11111111-1111-4111-8111-111111111111",
      companyName: "Companhia 1",
      role: "COMPANY",
    });

    await expect(verifyCompanySession(token)).resolves.toEqual({
      sub: "11111111-1111-4111-8111-111111111111",
      companyName: "Companhia 1",
      role: "COMPANY",
    });
  });

  it("rejects a guest token as a company session", async () => {
    const token = await signGuestSession();
    await expect(verifyCompanySession(token)).resolves.toBeNull();
  });
});

describe("guest session token", () => {
  it("accepts a valid guest token", async () => {
    const token = await signGuestSession();
    await expect(verifyGuestSession(token)).resolves.toBe(true);
  });

  it("rejects a company token as a guest session", async () => {
    const token = await signCompanySession({
      sub: "11111111-1111-4111-8111-111111111111",
      companyName: "Companhia 1",
      role: "COMPANY",
    });
    await expect(verifyGuestSession(token)).resolves.toBe(false);
  });
});
