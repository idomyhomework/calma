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
    <div className="fixed inset-x-0 bottom-16 mb-[env(safe-area-inset-bottom)] px-4">
      <div
        role="status"
        className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-lg border border-line bg-card px-4 py-3 shadow-md"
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
