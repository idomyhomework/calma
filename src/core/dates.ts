import type { DateKey } from "./calma";

/** Calendar month, 'YYYY-MM'. */
export type MonthKey = string;

/** ISO weekday: 1 = Monday … 7 = Sunday (the numbering Intl uses). */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** UTC midnight of a DateKey, or of the 1st for a MonthKey. */
function toUtc(key: DateKey | MonthKey): Date {
  const [year, month, day = 1] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDays(date: DateKey, days: number): DateKey {
  const utc = toUtc(date);
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function monthOf(date: DateKey): MonthKey {
  return date.slice(0, 7);
}

export function addMonths(month: MonthKey, months: number): MonthKey {
  const utc = toUtc(month);
  utc.setUTCMonth(utc.getUTCMonth() + months);
  return utc.toISOString().slice(0, 7);
}

export function isWeekday(value: unknown): value is Weekday {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 7
  );
}

/** Cells of a month view: blanks up to the 1st, then every Day of the month. */
export function monthGrid(
  month: MonthKey,
  weekStart: Weekday,
): (DateKey | null)[] {
  const firstWeekday = toUtc(month).getUTCDay() || 7; // JS Sunday 0 → ISO 7
  const blanks = (firstWeekday - weekStart + 7) % 7;
  const cells: (DateKey | null)[] = Array.from({ length: blanks }, () => null);

  for (
    let date = `${month}-01`;
    monthOf(date) === month;
    date = addDays(date, 1)
  ) {
    cells.push(date);
  }
  return cells;
}

/** Week info is newer than our TS lib: getWeekInfo() is the standard, weekInfo the older form. */
type LocaleWithWeekInfo = Intl.Locale & {
  getWeekInfo?: () => { firstDay: Weekday };
  weekInfo?: { firstDay: Weekday };
};

/** The usual first weekday for a locale such as 'en-US'; Monday when the browser can't tell. */
export function localeWeekStart(locale: string): Weekday {
  const intlLocale = new Intl.Locale(locale) as LocaleWithWeekInfo;
  const info = intlLocale.getWeekInfo?.() ?? intlLocale.weekInfo;
  return info?.firstDay ?? 1;
}

/** True for a real date written as 'YYYY-MM-DD' (rejects '2026-02-30' or 'today'). */
export function isDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && addDays(value, 0) === value;
}

/** True for a real month written as 'YYYY-MM'. */
export function isMonthKey(value: string): boolean {
  return /^\d{4}-\d{2}$/.test(value) && addMonths(value, 0) === value;
}
