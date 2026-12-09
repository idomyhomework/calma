import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { MOOD_VALUES, type MoodValue } from "../core/calma";
import { MOOD_DOT } from "./moodColors";

export function MoodPicker({
  question,
  value,
  onChange,
}: {
  question: string;
  value: MoodValue | null;
  onChange: (value: MoodValue | null) => void;
}) {
  const { t } = useTranslation();

  return (
    <fieldset className="mt-4">
      <legend className="font-serif text-lg">{question}</legend>
      <div className="mt-2 grid grid-cols-5 gap-1">
        {MOOD_VALUES.map((mood) => {
          const isChosen = mood === value;
          return (
            <button
              key={mood}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(isChosen ? null : mood)}
              className={clsx(
                "flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs hover:bg-line/50",
                isChosen ? "bg-card text-ink ring-1 ring-line" : "text-muted",
              )}
            >
              <span
                aria-hidden
                className={clsx(
                  "h-4 w-4 rounded-full",
                  MOOD_DOT[mood],
                  !isChosen && "opacity-60",
                )}
              />
              {t(`mood.${mood}`)}
            </button>
          );
        })}
      </div>
      {value !== null && (
        <p className="mt-1 text-xs text-muted">{t("mood.clearHint")}</p>
      )}
    </fieldset>
  );
}
