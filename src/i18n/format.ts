import type { DateKey } from "../core/calma";
import type { MonthKey, Weekday } from "../core/dates";

/** 'среда, 9 декабря' style; the year only when it is not the current one. */
export function formatDay(
  date: DateKey,
  language: string,
  today: DateKey,
): string {
  return new Intl.DateTimeFormat(language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** 'декабрь 2026 г.' style. */
export function formatMonth(month: MonthKey, language: string): string {
  return new Intl.DateTimeFormat(language, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

/** Short weekday names in grid order; 1–7 January 2024 is Monday to Sunday. */
export function weekdayNames(weekStart: Weekday, language: string): string[] {
  const format = new Intl.DateTimeFormat(language, {
    weekday: "short",
    timeZone: "UTC",
  });
  return Array.from({ length: 7 }, (_, index) => {
    const isoWeekday = ((weekStart - 1 + index) % 7) + 1;
    return format.format(new Date(Date.UTC(2024, 0, isoWeekday)));
  });
}

/** '12 декабря 2026 г.' style, in the device time zone. */
export function formatDate(instant: Date, language: string): string {
  return new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(
    instant,
  );
}
