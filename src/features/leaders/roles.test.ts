import { describe, expect, it } from "vitest";

import { canManageRole } from "@/features/leaders/roles";

describe("canManageRole", () => {
  it("lets a director manage every role", () => {
    expect(canManageRole("DIRECTOR", "DIRECTOR")).toBe(true);
    expect(canManageRole("DIRECTOR", "COORDINATOR")).toBe(true);
    expect(canManageRole("DIRECTOR", "ASSISTANT_COORDINATOR")).toBe(true);
  });

  it("restricts a coordinator to assistant coordinators", () => {
    expect(canManageRole("COORDINATOR", "ASSISTANT_COORDINATOR")).toBe(true);
    expect(canManageRole("COORDINATOR", "COORDINATOR")).toBe(false);
    expect(canManageRole("COORDINATOR", "DIRECTOR")).toBe(false);
  });
});
