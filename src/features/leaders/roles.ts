import type { ProfileRole } from "@/lib/types";

/**
 * A coordinator can manage assistant coordinators only. Only the director
 * pair can create or edit other directors/coordinators.
 */
export function canManageRole(
  actor: "DIRECTOR" | "COORDINATOR",
  target: ProfileRole
) {
  return actor === "DIRECTOR" || target === "ASSISTANT_COORDINATOR";
}
