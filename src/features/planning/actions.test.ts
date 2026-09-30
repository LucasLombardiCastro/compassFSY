import { beforeEach, describe, expect, it, vi } from "vitest";

import { GUEST_MODE_MESSAGE } from "@/lib/constants";

const { getSessionUser } = vi.hoisted(() => ({ getSessionUser: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/features/auth/session", () => ({ getSessionUser }));

import { savePlan, toggleCompleted } from "./actions";

describe("savePlan authorization", () => {
  beforeEach(() => {
    getSessionUser.mockReset();
  });

  it("rejects an unauthenticated caller", async () => {
    getSessionUser.mockResolvedValue(null);

    const result = await savePlan({}, new FormData());

    expect(result).toEqual({
      error: "Sessão expirada. Faça login novamente.",
    });
  });

  it("short-circuits for a guest without touching the database", async () => {
    getSessionUser.mockResolvedValue({ type: "GUEST" });

    const result = await savePlan({}, new FormData());

    expect(result).toEqual({ success: GUEST_MODE_MESSAGE });
  });
});

describe("toggleCompleted authorization", () => {
  beforeEach(() => {
    getSessionUser.mockReset();
  });

  it("rejects an unauthenticated caller", async () => {
    getSessionUser.mockResolvedValue(null);

    const result = await toggleCompleted("event-id", true);

    expect(result).toEqual({
      error: "Sessão expirada. Faça login novamente.",
    });
  });
});
