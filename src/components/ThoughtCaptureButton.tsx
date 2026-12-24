import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useThoughtsStore } from "../app/thoughtsStore";
import { useLocation } from "wouter";
import type { FormEvent } from "react";
import type { Valence, Emotion } from "../core/calma";
import { calma } from "../app/calma";
import { isDateKey } from "../core/dates";
import { EMOTIONS } from "../core/calma";

export function ThoughtCaptureButton() {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const [valence, setValence] = useState<Valence | null>(null);
  const [text, setText] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [path] = useLocation();
  const [toDiscuss, setDiscuss] = useState<boolean>(false);
  const bump = useThoughtsStore((state) => state.bump);
  const fromPath = path.slice("/day/".length);
  const today = calma.days.today();
  const date =
    path.startsWith("/day/") && isDateKey(fromPath) ? fromPath : today;
  const isFuture = date > today;

  function openForm() {
    setTime(calma.days.now());
    setOpen(true);
  }

  function toggleEmotion(value: Emotion) {
    setEmotions(
      (prev) =>
        prev.includes(value)
          ? prev.filter((e) => e !== value) // if there remove
          : [...prev, value], // if not there add
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (valence === null) return;
    await calma.thoughts.capture({
      date,
      time,
      text: trimmed,
      emotions,
      valence,
      toDiscuss,
    });
    bump();
    setText("");
    setValence(null);
    setEmotions([]);
    setDiscuss(false);
    setOpen(false);
  }
  if (isFuture) return null;
  return (
    <>
      <button
        type="button"
        onClick={openForm}
        aria-label={t("thought.capture")}
        className="fixed shadow-lg shadow-ink/15 dark:shadow-sage/30 bottom-[calc(6rem+env(safe-area-inset-bottom))] right-5 flex h-14 w-14 items-center justify-center rounded-full bg-sage text-paper transition-transform duration-300 ease-calm [view-transition-name:fab] hover:scale-110 active:scale-90 motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="text-3xl">
          +
        </span>
      </button>
      {isOpen && (
        <div className="fixed inset-0 z-20 flex items-end justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-fade-in bg-ink/30 backdrop-blur-sm motion-reduce:animate-none"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label={t("thought.capture")}
            className="relative w-full max-w-xl animate-sheet-up rounded-t-3xl border border-line bg-card p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-lg motion-reduce:animate-none"
          >
            <h2 className="mb-5 font-serif text-xl">{t("thought.capture")}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <textarea
                aria-label={t("thought.thought")}
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                autoFocus
                className="w-full resize-none rounded-xl border border-line bg-paper px-4 py-3 font-serif placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/50"
              />
              <input
                type="time"
                aria-label={t("thought.time")}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-line bg-paper px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sage/50"
              />
              <fieldset className="flex gap-2">
                <legend className="mb-2 text-sm text-muted">
                  {t("thought.valence.valence")}
                </legend>
                {(["good", "hard"] as const).map((v) => (
                  <label key={v} className="flex-1">
                    <input
                      type="radio"
                      name="valence"
                      checked={valence === v}
                      onChange={() => setValence(v)}
                      className="peer sr-only"
                    />
                    <span className="block cursor-pointer rounded-full border border-line py-2 text-center text-sm transition-[background-color,border-color,color,transform] duration-300 ease-calm active:scale-95 peer-checked:border-sage peer-checked:bg-sage/15 peer-checked:text-sage peer-focus-visible:ring-2 peer-focus-visible:ring-sage/50 motion-reduce:transition-none">
                      {t(`thought.valence.${v}`)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <fieldset className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm text-muted">
                  {t("thought.emotions.label")}
                </legend>
                {EMOTIONS.map((e) => (
                  <label key={e}>
                    <input
                      type="checkbox"
                      checked={emotions.includes(e)}
                      onChange={() => toggleEmotion(e)}
                      className="peer sr-only"
                    />
                    <span className="block cursor-pointer rounded-full border border-line px-3 py-1 text-sm transition-[background-color,border-color,color,transform] duration-300 ease-calm active:scale-95 peer-checked:border-sage peer-checked:bg-sage/15 peer-checked:text-sage peer-focus-visible:ring-2 peer-focus-visible:ring-sage/50 motion-reduce:transition-none">
                      {t(`thought.emotions.${e}`)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={toDiscuss}
                  onChange={() => setDiscuss((prev) => !prev)}
                  className="h-4 w-4 accent-sage focus-visible:ring-2 focus-visible:ring-sage/50"
                />
                {t("thought.toDiscuss")}
              </label>
              <button
                type="submit"
                disabled={!text.trim() || !valence || !time}
                className="rounded-xl bg-sage py-3 text-paper transition-[opacity,transform] duration-200 active:scale-[0.98] disabled:opacity-40 motion-reduce:transition-none"
              >
                {t("thought.save")}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
