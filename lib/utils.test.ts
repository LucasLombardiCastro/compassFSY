import { describe, expect, it } from "vitest";

import {
  cn,
  formatMonthShort,
  formatTime,
  formatWeekday,
  formatWeekdayShort,
  getFsyStartIso,
  initials,
  isSameDay,
  localToIso,
  toDateKey,
  toDatetimeLocal,
} from "@/lib/utils";

describe("initials", () => {
  it("returns '?' when there are no name parts", () => {
    expect(initials("   ")).toBe("?");
  });

  it("uses the first two letters for a single word", () => {
    expect(initials("Lucas")).toBe("LU");
    expect(initials("A")).toBe("A");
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

describe("date and time formatting", () => {
  // The suite pins TZ=America/Sao_Paulo (see vitest.config.mts).
  const friday = new Date("2027-02-05T12:00:00-03:00");

  it("formats time in 24h", () => {
    expect(formatTime("2027-02-05T18:00:00-03:00")).toBe("18:00");
  });

  it("formats the weekday names", () => {
    expect(formatWeekday(friday)).toBe("Sexta-feira");
    expect(formatWeekdayShort(friday)).toBe("Sex");
  });

  it("formats the abbreviated month", () => {
    expect(formatMonthShort(friday)).toBe("Fev");
  });

  it("derives the local date key", () => {
    expect(toDateKey(friday)).toBe("2027-02-05");
  });

  it("detects the same calendar day", () => {
    expect(isSameDay(friday, new Date(2027, 1, 5, 23))).toBe(true);
    expect(isSameDay(friday, new Date(2027, 1, 6))).toBe(false);
  });
});

describe("Sao Paulo timezone boundary", () => {
  it("converts a local datetime to UTC ISO", () => {
    expect(localToIso("2027-02-05T18:00")).toBe("2027-02-05T21:00:00.000Z");
  });

  it("converts a UTC ISO back to a local datetime", () => {
    expect(toDatetimeLocal("2027-02-05T21:00:00.000Z")).toBe(
      "2027-02-05T18:00"
    );
  });
});

describe("getFsyStartIso", () => {
  it("returns the earliest event start", () => {
    const iso = getFsyStartIso([
      { start_time: "2027-02-06T11:00:00.000Z" },
      { start_time: "2027-02-05T21:00:00.000Z" },
    ]);
    expect(iso).toBe("2027-02-05T21:00:00.000Z");
  });

  it("falls back to the configured FSY start when there are no events", () => {
    expect(getFsyStartIso([])).toBe("2027-02-05T08:00:00-03:00");
  });
});
