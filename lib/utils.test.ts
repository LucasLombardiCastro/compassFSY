import { describe, expect, it } from "vitest";

import { cn, initials } from "@/lib/utils";

describe("initials", () => {
  it("returns '?' when there are no name parts", () => {
    expect(initials("   ")).toBe("?");
  });

  it("uses the first two letters for a single word", () => {
    expect(initials("Lucas")).toBe("LU");
  });

  it("uses the first and last initials for a full name", () => {
    expect(initials("Lucas Lombardi Castro")).toBe("LC");
  });
});

describe("cn", () => {
  it("merges conflicting Tailwind classes", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });
});
