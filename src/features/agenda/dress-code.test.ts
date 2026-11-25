import { describe, expect, it } from "vitest";

import { buildDressCodeMap, defaultDressCodeForDate } from "./dress-code";

describe("defaultDressCodeForDate", () => {
  it("maps the official FSY 2027 week", () => {
    expect(defaultDressCodeForDate("2027-02-05")).toBe("Roupa Casual");
    expect(defaultDressCodeForDate("2027-02-06")).toBe(
      "Camiseta de Equipe FSY"
    );
    expect(defaultDressCodeForDate("2027-02-07")).toBe("Roupa de Domingo");
    expect(defaultDressCodeForDate("2027-02-08")).toBe(
      "Camiseta de Equipe FSY"
    );
    expect(defaultDressCodeForDate("2027-02-09")).toBe(
      "Camiseta de Equipe FSY e roupa de Domingo"
    );
    expect(defaultDressCodeForDate("2027-02-10")).toBe(
      "Camiseta de Equipe FSY"
    );
  });

  it("returns an empty string for an invalid date", () => {
    expect(defaultDressCodeForDate("not-a-date")).toBe("");
  });
});

describe("buildDressCodeMap", () => {
  it("uses defaults when there is no stored row", () => {
    expect(buildDressCodeMap(["2027-02-05"])).toEqual({
      "2027-02-05": "Roupa Casual",
    });
  });

  it("lets the stored value override the default", () => {
    expect(
      buildDressCodeMap(
        ["2027-02-05"],
        [{ date: "2027-02-05", dress_code: "Camiseta azul" }]
      )
    ).toEqual({ "2027-02-05": "Camiseta azul" });
  });

  it("ignores rows outside the event dates", () => {
    expect(
      buildDressCodeMap(
        ["2027-02-05"],
        [{ date: "2027-03-01", dress_code: "Outra roupa" }]
      )
    ).toEqual({ "2027-02-05": "Roupa Casual" });
  });
});
