import { describe, expect, it } from "vitest";

import { dressCodeSchema } from "./schemas";

describe("dressCodeSchema", () => {
  it("accepts a valid date and text", () => {
    const parsed = dressCodeSchema.parse({
      date: "2027-02-05",
      dressCode: " Roupa Casual ",
    });
    expect(parsed.dressCode).toBe("Roupa Casual");
  });

  it("rejects an invalid date", () => {
    expect(
      dressCodeSchema.safeParse({ date: "05/02/2027", dressCode: "Roupa" })
        .success
    ).toBe(false);
  });

  it("rejects text longer than 160 characters", () => {
    expect(
      dressCodeSchema.safeParse({
        date: "2027-02-05",
        dressCode: "x".repeat(161),
      }).success
    ).toBe(false);
  });
});
