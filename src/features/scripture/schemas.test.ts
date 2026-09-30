import { describe, expect, it } from "vitest";

import { saveScriptureSchema } from "./schemas";

const UUID = "11111111-1111-4111-8111-111111111111";

describe("saveScriptureSchema", () => {
  it("accepts an empty scripture", () => {
    expect(
      saveScriptureSchema.safeParse({ companyId: UUID, scripture: "" }).success
    ).toBe(true);
  });
});
