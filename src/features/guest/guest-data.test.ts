import { describe, expect, it } from "vitest";

import { guestCompanies } from "@/features/guest/guest-data";

describe("guestCompanies", () => {
  it("never exposes password hashes", () => {
    for (const company of guestCompanies()) {
      expect(company).not.toHaveProperty("password_hash");
      expect(Object.keys(company)).not.toContain("password_hash");
    }
  });
});
