import { describe, it, expect } from "vitest";
import { isIsoDate, formatCheckDate, toIsoDate } from "./checkDate";

describe("isIsoDate", () => {
  it.each([
    { name: "a real calendar day", value: "2026-12-31", expected: true },
    { name: "a leap day in a leap year", value: "2028-02-29", expected: true },
    { name: "a leap day in a common year", value: "2027-02-29", expected: false },
    { name: "a month past December", value: "2026-13-01", expected: false },
    { name: "a US-style date", value: "12/31/2026", expected: false },
    { name: "a full timestamp", value: "2026-12-31T19:30:00Z", expected: false },
    { name: "a number", value: 20261231, expected: false },
  ])("$name", ({ value, expected }) => {
    expect(isIsoDate(value)).toBe(expected);
  });
});

describe("formatCheckDate", () => {
  it("prints the stored day regardless of the viewer's timezone", () => {
    expect(formatCheckDate("2026-12-31")).toBe("Dec 31, 2026");
    expect(formatCheckDate("2027-01-01")).toBe("Jan 1, 2027");
  });
});

describe("toIsoDate", () => {
  it("uses the local calendar day, not the UTC one", () => {
    expect(toIsoDate(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
    expect(toIsoDate(new Date(2027, 0, 1, 0, 5))).toBe("2027-01-01");
  });
});
