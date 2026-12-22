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

  function openForm() {
    setTime(calma.days.now());
    setOpen(!isOpen);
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
    const fromPath = path.slice("/day/".length);
    const date =
      path.startsWith("/day/") && isDateKey(fromPath)
        ? fromPath
        : calma.days.today();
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
  return (
    <>
      <button
        type="button"
        onClick={openForm}
        aria-label={t("thought.capture")}
        className="fixed bottom-20 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage text-paper shadow-md"
      >
        <span aria-hidden="true" className="text-3xl">
          +
        </span>
      </button>
      {isOpen && (
        <div className="fixed inset-0 z-20 flex items-end justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label={t("thought.capture")}
            className="relative w-full max-w-xl rounded-t-2xl border border-line bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-md"
          >
            <h2 className="mb-3 font-serif text-lg">{t("thought.capture")}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <textarea
                aria-label={t("thought.thought")}
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                autoFocus
                className="w-full resize-none rounded-lg border border-line bg-paper px-3 py-2 font-serif placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/50"
              />
              <input
                type="time"
                aria-label={t("thought.time")}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full resize-none rounded-lg border border-line bg-paper px-3 py-2 font-serif placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/50"
              />
              <fieldset className="flex gap-2">
                <legend className="mb-2 text-sm text-muted">
                  {t("thought.valence.valence")}
                </legend>
                {(["hard", "good"] as const).map((v) => (
                  <label key={v} className="flex-1">
                    <input
                      type="radio"
                      name="valence"
                      checked={valence === v}
                      onChange={() => setValence(v)}
                      className="peer sr-only"
                    />
                    <span className="block cursor-pointer rounded-full border border-line py-2 text-center text-sm peer-checked:border-sage peer-checked:bg-sage/15 peer-checked:text-sage peer-focus-visible:ring-2 peer-focus-visible:ring-sage/50">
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
                    <span className="block cursor-pointer rounded-full border border-line px-3 py-1 text-sm peer-checked:border-sage peer-checked:bg-sage/15 peer-checked:text-sage peer-focus-visible:ring-2 peer-focus-visible:ring-sage/50">
                      {t(`thought.emotions.${e}`)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={toDiscuss}
                  onChange={() => setDiscuss(!toDiscuss)}
                  className="h-4 w-4 accent-sage focus-visible:ring-2 focus-visible:ring-sage/50"
                />
                {t("thought.toDiscuss")}
              </label>
              <button
                type="submit"
                disabled={!text.trim() || !valence}
                className="rounded-lg bg-sage py-2 text-paper disabled:opacity-40"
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
