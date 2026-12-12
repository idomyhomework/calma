import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import clsx from "clsx";
import { calma } from "../app/calma";
import {
  addMonths,
  isWeekday,
  localeWeekStart,
  monthGrid,
  monthOf,
  type MonthKey,
  type Weekday,
} from "../core/dates";
import { formatDay, formatMonth, weekdayNames } from "../i18n/format";
import { useEffect, useState } from "react";
import type { MonthSummary, DateKey, MoodValue } from "../core/calma";
import { MOOD_CELL } from "../components/moodColors";

/** The device locale, not the UI language: en-US and en-GB start weeks differently. */
const deviceWeekStart = localeWeekStart(navigator.language);

export function CalendarScreen({ month }: { month?: MonthKey }) {
  const { t, i18n } = useTranslation();
  const today = calma.days.today();
  const shown = month ?? monthOf(today);
  const isCurrentMonth = shown === monthOf(today);
  const [summary, setSummary] = useState<MonthSummary | null>(null);

  useEffect(() => {
    let ignore = false;
    void calma.months.read(shown).then((next) => {
      if (!ignore) setSummary(next);
    });
    return () => {
      ignore = true;
    };
  }, [shown]);

  // undefined: not read yet; null: follow the device.
  const [chosenWeekStart, setChosenWeekStart] = useState<Weekday | null>();

  useEffect(() => {
    let ignore = false;
    void calma.settings.weekStart().then((stored) => {
      if (!ignore) setChosenWeekStart(stored);
    });
    return () => {
      ignore = true;
    };
  }, []);

  function handleWeekStart(next: Weekday | null) {
    setChosenWeekStart(next);
    void calma.settings.setWeekStart(next);
  }

  if (chosenWeekStart === undefined) return null;
  const weekStart = chosenWeekStart ?? deviceWeekStart;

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
            <DayCell
              key={date}
              date={date}
              today={today}
              mood={summary?.moodCheckIns[date]}
            />
          ),
        )}
      </div>
      <WeekStartSetting value={chosenWeekStart} onChange={handleWeekStart} />
      <p className="mt-4 text-center text-sm">
        <Link href="/backup" className="text-sage hover:underline">
          {t("backup.title")}
        </Link>
      </p>
    </section>
  );
}

function DayCell({
  date,
  today,
  mood,
}: {
  date: DateKey;
  today: DateKey;
  mood: MoodValue | undefined;
}) {
  const { t, i18n } = useTranslation();
  const isToday = date === today;
  const dayLabel = formatDay(date, i18n.language, today);

  return (
    <Link
      href={`/day/${date}`}
      aria-label={
        mood
          ? t("calendar.dayWithMood", {
              day: dayLabel,
              mood: t(`mood.${mood}`),
            })
          : dayLabel
      }
      aria-current={isToday ? "date" : undefined}
      className={clsx(
        "flex aspect-square items-center justify-center rounded-lg font-serif text-lg",
        mood ? [MOOD_CELL[mood], "hover:opacity-80"] : "hover:bg-line/50",
        isToday && "font-semibold ring-1 ring-sage",
        isToday && !mood && "bg-sage/15 text-sage",
      )}
    >
      {Number(date.slice(8))}
    </Link>
  );
}

function WeekStartSetting({
  value,
  onChange,
}: {
  value: Weekday | null;
  onChange: (weekStart: Weekday | null) => void;
}) {
  const { t } = useTranslation();

  return (
    <label className="mt-8 flex items-center justify-center gap-2 text-sm text-muted">
      {t("calendar.weekStart")}
      <select
        value={value === null ? "device" : String(value)}
        onChange={(event) => {
          const picked = Number(event.target.value);
          onChange(isWeekday(picked) ? picked : null);
        }}
        className="rounded-lg border border-line bg-card px-2 py-1 text-ink"
      >
        <option value="device">{t("calendar.weekStartDevice")}</option>
        <option value="1">{t("calendar.weekStartMonday")}</option>
        <option value="7">{t("calendar.weekStartSunday")}</option>
      </select>
    </label>
  );
}
