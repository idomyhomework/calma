import { describe, it, expect } from "vitest";
import {
  addDays,
  addMonths,
  isDateKey,
  isMonthKey,
  localeWeekStart,
  monthGrid,
  monthOf,
} from "./dates";

describe("addDays", () => {
  it.each([
    { date: "2026-12-08", days: 1, expected: "2026-12-09" },
    { date: "2026-12-08", days: -1, expected: "2026-12-07" },
    { date: "2026-12-31", days: 1, expected: "2027-01-01" },
    { date: "2026-03-01", days: -1, expected: "2026-02-28" },
    { date: "2028-03-01", days: -1, expected: "2028-02-29" },
    { date: "2026-03-28", days: 2, expected: "2026-03-30" }, // over the EU summer-time switch
  ])("$date + $days is $expected", ({ date, days, expected }) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

describe("months", () => {
  it("monthOf takes the month of a Day", () => {
    expect(monthOf("2026-12-08")).toBe("2026-12");
  });

  it.each([
    { month: "2026-12", months: 1, expected: "2027-01" },
    { month: "2026-01", months: -1, expected: "2025-12" },
    { month: "2026-05", months: 0, expected: "2026-05" },
  ])("$month + $months is $expected", ({ month, months, expected }) => {
    expect(addMonths(month, months)).toBe(expected);
  });
});

describe("monthGrid", () => {
  it.each([
    { month: "2026-12", weekStart: 1, blanks: 1, days: 31 }, // starts on Tuesday
    { month: "2026-12", weekStart: 7, blanks: 2, days: 31 },
    { month: "2026-02", weekStart: 1, blanks: 6, days: 28 }, // starts on Sunday
    { month: "2026-02", weekStart: 7, blanks: 0, days: 28 },
    { month: "2028-02", weekStart: 1, blanks: 1, days: 29 }, // leap year
  ] as const)(
    "$month with the week starting on $weekStart has $blanks blanks, then $days Days",
    ({ month, weekStart, blanks, days }) => {
      const cells = monthGrid(month, weekStart);

      expect(cells.slice(0, blanks)).toEqual(Array(blanks).fill(null));
      expect(cells[blanks]).toBe(`${month}-01`);
      expect(cells.at(-1)).toBe(`${month}-${days}`);
      expect(cells).toHaveLength(blanks + days);
    },
  );
});

describe("localeWeekStart", () => {
  it.each([
    { locale: "en-US", expected: 7 },
    { locale: "es-MX", expected: 7 },
    { locale: "en-GB", expected: 1 },
    { locale: "ru-RU", expected: 1 },
    { locale: "es-ES", expected: 1 },
    { locale: "es-AR", expected: 1 },
  ])("the week starts on $expected in $locale", ({ locale, expected }) => {
    expect(localeWeekStart(locale)).toBe(expected);
  });
});

describe("isDateKey", () => {
  it.each([
    { value: "2026-12-08", expected: true },
    { value: "2028-02-29", expected: true },
    { value: "2026-02-29", expected: false },
    { value: "2026-13-01", expected: false },
    { value: "2026-1-08", expected: false },
    { value: "today", expected: false },
  ])("$value is a DateKey: $expected", ({ value, expected }) => {
    expect(isDateKey(value)).toBe(expected);
  });
});

describe("isMonthKey", () => {
  it.each([
    { value: "2026-12", expected: true },
    { value: "2026-13", expected: false },
    { value: "2026-1", expected: false },
    { value: "2026-12-01", expected: false },
  ])("$value is a MonthKey: $expected", ({ value, expected }) => {
    expect(isMonthKey(value)).toBe(expected);
  });
});
