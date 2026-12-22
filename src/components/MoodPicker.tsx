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
    <fieldset className="mt-10">
      <legend className="font-serif text-lg">{question}</legend>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {MOOD_VALUES.map((mood) => {
          const isChosen = mood === value;
          return (
            <button
              key={mood}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(isChosen ? null : mood)}
              className={clsx(
                "group flex flex-col items-center gap-2 rounded-2xl px-1 py-3 text-xs transition-[background-color,color,box-shadow,transform] duration-300 ease-calm hover:bg-line/50 active:scale-95 motion-reduce:transition-none",
                isChosen
                  ? "bg-card text-ink shadow-sm ring-1 ring-line"
                  : "text-muted",
              )}
            >
              <span
                aria-hidden
                className={clsx(
                  "h-4 w-4 rounded-full transition-[opacity,transform] duration-300 ease-calm motion-reduce:transition-none",
                  MOOD_DOT[mood],
                  isChosen
                    ? "scale-150"
                    : "opacity-60 group-hover:scale-125 group-hover:opacity-90",
                )}
              />
              {t(`mood.${mood}`)}
            </button>
          );
        })}
      </div>
      {value !== null && (
        <p className="mt-2 animate-fade-in text-xs text-muted motion-reduce:animate-none">
          {t("mood.clearHint")}
        </p>
      )}
    </fieldset>
  );
}
