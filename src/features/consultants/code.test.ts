import { describe, expect, it } from "vitest";

import { buildConsultantCode, splitConsultantName } from "./code";

describe("splitConsultantName", () => {
  it("uses the first name and the last surname", () => {
    expect(splitConsultantName("Ana Beatriz Souza Lima")).toEqual({
      firstName: "Ana",
      lastName: "Lima",
    });
  });

  it("handles a single name", () => {
    expect(splitConsultantName("Ana")).toEqual({
      firstName: "Ana",
      lastName: "",
    });
  });
});

describe("buildConsultantCode", () => {
  it("uses the initials plus a sequential number", () => {
    expect(buildConsultantCode("Ana", "Souza")).toBe("AS1");
    expect(buildConsultantCode("Ana", "Souza", ["AS1"])).toBe("AS2");
    expect(buildConsultantCode("Ana", "Souza", ["AS1", "AS4"])).toBe("AS5");
  });

  it("ignores accents and casing", () => {
    expect(buildConsultantCode("Ágata", "álvares", ["aa2"])).toBe("AA3");
  });

  it("does not collide with other initials", () => {
    expect(buildConsultantCode("Bruno", "Souza", ["AS1", "BS1"])).toBe("BS2");
  });

  it("uses only the last surname when the field has more than one", () => {
    expect(buildConsultantCode("Ana", "Souza Lima")).toBe("AL1");
  });
});
