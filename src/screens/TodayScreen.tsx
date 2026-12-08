import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { calma } from "../app/calma";
import type { Day, Task } from "../core/calma";

export function TodayScreen() {
  const { t } = useTranslation();
  const [day, setDay] = useState<Day | null>(null);
  const [title, setTitle] = useState("");

  const refresh = useCallback(async () => {
    setDay(await calma.days.read(calma.days.today()));
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !day) return;
    // await calma.tasks.add(day.date, trimmed);
    setTitle("");
    await refresh();
  }

  async function handleDone(id: string) {
    setDay(
      (current) =>
        current && {
          ...current,
          tasks: current.tasks.map<Task>((task) =>
            task.id === id ? { ...task, status: "done" } : task,
          ),
        },
    );
    try {
      await calma.tasks.markDone(id);
    } finally {
      await refresh();
    }
  }

  if (!day) return null;

  return (
    <section className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-2xl">{t("nav.today")}</h1>

      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <label htmlFor="new-task" className="sr-only">
          {t("today.newTaskLabel")}
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={t("today.newTaskPlaceholder")}
          className="flex-1 rounded-lg border border-line bg-card px-3 py-2 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/50"
        />
        <button
          type="submit"
          className="rounded-lg border border-line bg-card px-4 py-2 hover:bg-line/50"
        >
          {t("today.addTask")}
        </button>
      </form>

      {day.tasks.length === 0 ? (
        <p className="mt-6 font-serif text-muted">{t("today.empty")}</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {day.tasks.map((task) => (
            <li key={task.id}>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-sage"
                  checked={task.status === "done"}
                  disabled={task.status === "done"}
                  onChange={() => void handleDone(task.id)}
                  aria-label={t("today.markDone", { title: task.title })}
                />
                <span
                  className={clsx(
                    "font-serif",
                    task.status === "done" && "line-through text-muted",
                  )}
                >
                  {task.title}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
