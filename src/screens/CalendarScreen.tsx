import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import clsx from "clsx";
import { calma } from "../app/calma";
import {
  addMonths,
  localeWeekStart,
  monthGrid,
  monthOf,
  type MonthKey,
} from "../core/dates";
import { formatDay, formatMonth, weekdayNames } from "../i18n/format";

/** The device locale, not the UI language: en-US and en-GB start weeks differently. */
const weekStart = localeWeekStart(navigator.language);

export function CalendarScreen({ month }: { month?: MonthKey }) {
  const { t, i18n } = useTranslation();
  const today = calma.days.today();
  const shown = month ?? monthOf(today);
  const isCurrentMonth = shown === monthOf(today);

  return (
    <section className="mx-auto max-w-xl px-4 py-6">
      <header className="flex items-start justify-between gap-2">
        <Link
          href={`/calendar/${addMonths(shown, -1)}`}
          replace
          aria-label={t("calendar.previous")}
          className="rounded px-2 text-2xl leading-none text-muted hover:bg-line/50"
        >
          ‹
        </Link>
        <div className="text-center">
          <h1 className="font-serif text-2xl first-letter:uppercase">
            {formatMonth(shown, i18n.language)}
          </h1>
          {!isCurrentMonth && (
            <Link
              href="/calendar"
              replace
              className="text-sm text-sage hover:underline"
            >
              {t("calendar.backToThisMonth")}
            </Link>
          )}
        </div>
        <Link
          href={`/calendar/${addMonths(shown, 1)}`}
          replace
          aria-label={t("calendar.next")}
          className="rounded px-2 text-2xl leading-none text-muted hover:bg-line/50"
        >
          ›
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-7 gap-1 text-center">
        {weekdayNames(weekStart, i18n.language).map((name) => (
          <div key={name} className="pb-2 text-xs text-muted" aria-hidden>
            {name}
          </div>
        ))}
        {monthGrid(shown, weekStart).map((date, index) =>
          date === null ? (
            <div key={`blank-${index}`} />
          ) : (
            <Link
              key={date}
              href={`/day/${date}`}
              aria-label={formatDay(date, i18n.language, today)}
              aria-current={date === today ? "date" : undefined}
              className={clsx(
                "flex aspect-square items-center justify-center rounded-lg font-serif text-lg hover:bg-line/50",
                date === today && "bg-sage/15 font-semibold text-sage ring-1 ring-sage",
              )}
            >
              {Number(date.slice(8))}
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
