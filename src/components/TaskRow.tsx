import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import type { Task } from "../core/calma";

interface TaskRowProps {
  task: Task;
  dragHandle: ReactNode;
  canMoveToToday: boolean;
  onToggleDone: () => void;
  onEdit: (title: string) => void;
  onLetGo: () => void;
  onReopen: () => void;
  onDelete: () => void;
  onMoveToToday: () => void;
}

export function TaskRow({
  task,
  dragHandle,
  canMoveToToday,
  onToggleDone,
  onEdit,
  onLetGo,
  onReopen,
  onDelete,
  onMoveToToday,
}: TaskRowProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isLetGo = task.status === "letGo";

  function act(action: () => void) {
    setMenuOpen(false);
    action();
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        {dragHandle}
        {isLetGo ? (
          <span className="h-5 w-5 shrink-0" aria-hidden />
        ) : (
          <input
            type="checkbox"
            className="h-5 w-5 shrink-0 accent-sage"
            checked={task.status === "done"}
            onChange={onToggleDone}
            aria-label={t("day.markDone", { title: task.title })}
          />
        )}

        {editing ? (
          <TitleInput
            initial={task.title}
            label={t("task.titleLabel")}
            onSave={(title) => {
              setEditing(false);
              onEdit(title);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            title={t("task.edit")}
            className={clsx(
              "min-w-0 flex-1 break-words py-1 text-left font-serif transition-colors duration-300",
              task.status === "done" && "text-muted line-through",
              isLetGo && "text-muted",
            )}
          >
            {task.title}
          </button>
        )}

        {isLetGo && (
          <span className="shrink-0 text-xs italic text-muted">
            {t("task.letGoMark")}
          </span>
        )}

        {canMoveToToday && (
          <button
            type="button"
            onClick={onMoveToToday}
            className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-sage hover:bg-line/50"
          >
            {t("task.moveToToday")}
          </button>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={t("task.actions", { title: task.title })}
          className="shrink-0 rounded px-2 text-lg leading-none text-muted hover:bg-line/50"
        >
          …
        </button>
      </div>

      {menuOpen && (
        <div className="ml-16 mt-2 flex animate-blur-in flex-wrap gap-2 motion-reduce:animate-none">
          {task.status === "open" ? (
            <MenuButton onClick={() => act(onLetGo)}>{t("task.letGo")}</MenuButton>
          ) : (
            <MenuButton onClick={() => act(onReopen)}>
              {t("task.reopen")}
            </MenuButton>
          )}
          <MenuButton onClick={() => act(onDelete)}>{t("task.delete")}</MenuButton>
        </div>
      )}
    </div>
  );
}

function MenuButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-line bg-card px-3 py-1 text-sm transition-[background-color,transform] duration-200 hover:bg-line/50 active:scale-95 motion-reduce:transition-none"
    >
      {children}
    </button>
  );
}

/** Enter or leaving the field saves; Esc or an empty title keeps the old one. */
function TitleInput({
  initial,
  label,
  onSave,
  onCancel,
}: {
  initial: string;
  label: string;
  onSave: (title: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const cancelled = useRef(false);

  function finish() {
    const trimmed = value.trim();
    if (cancelled.current || !trimmed || trimmed === initial) onCancel();
    else onSave(trimmed);
  }

  return (
    <input
      autoFocus
      aria-label={label}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key === "Escape") cancelled.current = true;
        if (event.key === "Enter" || event.key === "Escape") {
          event.currentTarget.blur();
        }
      }}
      className="min-w-0 flex-1 rounded border border-line bg-card px-2 py-1 font-serif focus:outline-none focus:ring-2 focus:ring-sage/50"
    />
  );
}
