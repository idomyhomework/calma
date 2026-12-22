import { useEffect, useEffectEvent } from "react";
import { useTranslation } from "react-i18next";

const VISIBLE_MS = 5000;

/** A quiet bar above the navigation; give it a new key to restart its timer. */
export function UndoBar({
  message,
  onUndo,
  onDismiss,
}: {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    const timer = setTimeout(dismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] pl-4 pr-24">
      <div
        role="status"
        className="mx-auto flex max-w-xl animate-sheet-up items-center justify-between gap-3 rounded-2xl border border-line/70 bg-card/80 px-5 py-3.5 shadow-lg backdrop-blur-xl motion-reduce:animate-none"
      >
        <span className="min-w-0 truncate font-serif">{message}</span>
        <button
          type="button"
          onClick={onUndo}
          className="shrink-0 font-semibold text-sage hover:underline"
        >
          {t("undo.action")}
        </button>
      </div>
    </div>
  );
}
