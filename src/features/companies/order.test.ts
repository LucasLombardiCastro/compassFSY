import { describe, expect, it } from "vitest";

import { compareCompanyNames, sortCompaniesByName } from "./order";

describe("sortCompaniesByName", () => {
  it("orders numeric company names naturally", () => {
    const companies = [
      { name: "Companhia 10" },
      { name: "Companhia 2" },
      { name: "Companhia 1" },
    ];

    expect(sortCompaniesByName(companies).map((c) => c.name)).toEqual([
      "Companhia 1",
      "Companhia 2",
      "Companhia 10",
    ]);
  });

  it("keeps short numeric names before zero-padded ones", () => {
    const companies = [
      { name: "Companhia 02" },
      { name: "Companhia 2" },
      { name: "Companhia 01" },
      { name: "Companhia 1" },
    ];

    expect(sortCompaniesByName(companies).map((c) => c.name)).toEqual([
      "Companhia 1",
      "Companhia 01",
      "Companhia 2",
      "Companhia 02",
    ]);
  });

  it("ignores surrounding whitespace", () => {
    const companies = [{ name: "  Companhia 10 " }, { name: "Companhia 2" }];

    expect(sortCompaniesByName(companies).map((c) => c.name)).toEqual([
      "Companhia 2",
      "  Companhia 10 ",
    ]);
  });

  it("does not mutate the input array", () => {
    const companies = [{ name: "Companhia 2" }, { name: "Companhia 1" }];

    sortCompaniesByName(companies);

    expect(companies.map((c) => c.name)).toEqual([
      "Companhia 2",
      "Companhia 1",
    ]);
  });

  it("falls back to alphabetical order for non-numeric names", () => {
    const companies = [
      { name: "Companhia Leões" },
      { name: "Companhia Águias" },
      { name: "Companhia Coragem" },
    ];

    expect(sortCompaniesByName(companies).map((c) => c.name)).toEqual([
      "Companhia Águias",
      "Companhia Coragem",
      "Companhia Leões",
    ]);
  });
});

describe("compareCompanyNames", () => {
  it("treats accented and unaccented names as equal", () => {
    expect(compareCompanyNames("Companhia Aguias", "Companhia Águias")).toBe(0);
  });
});
