import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { MoodPicker } from "../components/MoodPicker";
import { useTranslation } from "react-i18next";
import type { MoodValue } from "../core/calma";
import { Link } from "wouter";
import { BackupReminder } from "../components/BackupReminder";
import clsx from "clsx";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { calma } from "../app/calma";
import type { Day, DateKey, Task, TaskStatus, Thought } from "../core/calma";
import { addDays } from "../core/dates";
import { formatDay } from "../i18n/format";
import { TaskRow } from "../components/TaskRow";
import { UndoBar } from "../components/UndoBar";
import { useThoughtsStore } from "../app/thoughtsStore";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SECTION = "mx-auto max-w-xl px-5 py-8";
const ARROW =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition-[background-color,transform] duration-200 hover:bg-line/50 active:scale-90 motion-reduce:transition-none";

/** Staggers how list items blur in, so a list arrives one row after another. */
const stagger = (index: number) => ({
  animationDelay: `${Math.min(index, 4) * 20}ms`,
});

type TasksChange = (tasks: Task[]) => Task[];

const withStatus =
  (id: string, status: TaskStatus): TasksChange =>
  (tasks) =>
    tasks.map((task) => (task.id === id ? { ...task, status } : task));

const without =
  (id: string): TasksChange =>
  (tasks) =>
    tasks.filter((task) => task.id !== id);

export function DayScreen({ date }: { date: DateKey }) {
  const { t, i18n } = useTranslation();
  const [day, setDay] = useState<Day | null>(null);
  const revision = useThoughtsStore((state) => state.revision);
  const [title, setTitle] = useState("");
  const [deleted, setDeleted] = useState<Task | null>(null);
  const today = calma.days.today();
  const isToday = date === today;
  const isPast = date < today;
  const isFuture = date > today;
  const dayName = formatDay(date, i18n.language, today);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    let ignore = false;
    void calma.days.read(date).then((next) => {
      if (!ignore) setDay(next);
    });
    return () => {
      ignore = true;
    };
  }, [date, revision]);

  async function refresh() {
    setDay(await calma.days.read(date));
  }

  async function toggleToDiscuss(thought: Thought) {
    await calma.thoughts.edit(thought.id, { toDiscuss: !thought.toDiscuss });
    await refresh();
  }

  /** Shows the change at once, stores it, then shows what is really stored. */
  async function change(next: TasksChange, store: () => Promise<unknown>) {
    setDay((current) => current && { ...current, tasks: next(current.tasks) });
    try {
      await store();
    } finally {
      await refresh();
    }
  }

  const storeStatus = {
    open: calma.tasks.reopen,
    done: calma.tasks.markDone,
    letGo: calma.tasks.letGo,
  } satisfies Record<TaskStatus, (id: string) => Promise<void>>;

  function setStatus(id: string, status: TaskStatus) {
    void change(withStatus(id, status), () => storeStatus[status](id));
  }

  function handleDelete(id: string) {
    void change(without(id), async () =>
      setDeleted(await calma.tasks.delete(id)),
    );
  }

  function handleUndo(task: Task) {
    setDeleted(null);
    void change(
      (tasks) => tasks,
      () => calma.tasks.restore(task),
    );
  }

  async function handleMood(value: MoodValue | null) {
    setDay((current) => current && { ...current, moodCheckIn: value });
    try {
      await (value === null
        ? calma.moodCheckIns.clear(date)
        : calma.moodCheckIns.set(date, value));
    } finally {
      await refresh();
    }
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await calma.tasks.add(date, trimmed);
    setTitle("");
    await refresh();
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!day || !over || active.id === over.id) return;
    const ids = day.tasks.map((task) => task.id);
    const reordered = arrayMove(
      day.tasks,
      ids.indexOf(String(active.id)),
      ids.indexOf(String(over.id)),
    );
    void change(
      () => reordered,
      () => calma.tasks.reorder(reordered.map((task) => task.id)),
    );
  }

  const header = (
    <header className="flex items-center justify-between gap-2">
      <Link
        href={`/day/${addDays(date, -1)}`}
        aria-label={t("day.previous")}
        className={ARROW}
      >
        <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
      </Link>
      <div className="rounded-2xl px-2 text-center [view-transition-name:day-title]">
        <h1 className="font-serif text-2xl first-letter:uppercase">
          {isToday ? t("nav.today") : dayName}
        </h1>
        {isToday ? (
          <p className="text-sm text-muted first-letter:uppercase">{dayName}</p>
        ) : (
          <Link href="/" className="text-sm text-sage hover:underline">
            {t("day.backToToday")}
          </Link>
        )}
      </div>
      <Link
        href={`/day/${addDays(date, 1)}`}
        aria-label={t("day.next")}
        className={ARROW}
      >
        <ChevronRight
          aria-hidden="true"
          className="h-5 w-5"
          strokeWidth={1.5}
        />
      </Link>
    </header>
  );

  if (!day) return <section className={SECTION}>{header}</section>;

  const tasks = day.tasks;
  const titleOf = (id: UniqueIdentifier) =>
    tasks.find((task) => task.id === id)?.title ?? "";
  const positionOf = (id: UniqueIdentifier) =>
    tasks.findIndex((task) => task.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      t("reorder.picked", { title: titleOf(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t("reorder.over", {
            title: titleOf(active.id),
            position: positionOf(over.id),
            count: tasks.length,
          })
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? t("reorder.dropped", {
            title: titleOf(active.id),
            position: positionOf(over.id),
            count: tasks.length,
          })
        : undefined,
    onDragCancel: ({ active }) =>
      t("reorder.cancelled", { title: titleOf(active.id) }),
  };

  return (
    <section className={SECTION}>
      {header}
      {!isFuture && (
        <MoodPicker
          question={isToday ? t("mood.questionToday") : t("mood.question")}
          value={day.moodCheckIn}
          onChange={(value) => void handleMood(value)}
        />
      )}
      <form onSubmit={handleAdd} className="mt-10 flex gap-2">
        <label htmlFor="new-task" className="sr-only">
          {t("day.newTaskLabel")}
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={
            isToday
              ? t("day.newTaskPlaceholderToday")
              : t("day.newTaskPlaceholder")
          }
          className="min-w-0 flex-1 rounded-xl border border-line bg-card px-4 py-3 transition-shadow duration-200 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-sage/50"
        />
        <button
          type="submit"
          className="rounded-xl border border-line bg-card px-5 py-3 transition-[background-color,transform] duration-200 hover:bg-line/50 active:scale-95 motion-reduce:transition-none"
        >
          {t("day.addTask")}
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="mt-8 animate-blur-in font-serif text-muted motion-reduce:animate-none">
          {t("day.empty")}
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements,
            screenReaderInstructions: { draggable: t("reorder.instructions") },
          }}
        >
          <SortableContext
            items={tasks.map((task) => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="mt-8 space-y-3">
              {tasks.map((task, index) => (
                <SortableItem
                  key={task.id}
                  id={task.id}
                  index={index}
                  handleLabel={t("reorder.handle", { title: task.title })}
                >
                  {(dragHandle) => (
                    <TaskRow
                      task={task}
                      dragHandle={dragHandle}
                      canMoveToToday={isPast && task.status === "open"}
                      onToggleDone={() =>
                        task.status === "done"
                          ? setStatus(task.id, "open")
                          : setStatus(task.id, "done")
                      }
                      onEdit={(newTitle) =>
                        void change(
                          (all) =>
                            all.map((each) =>
                              each.id === task.id
                                ? { ...each, title: newTitle }
                                : each,
                            ),
                          () => calma.tasks.edit(task.id, newTitle),
                        )
                      }
                      onLetGo={() => setStatus(task.id, "letGo")}
                      onReopen={() => setStatus(task.id, "open")}
                      onDelete={() => handleDelete(task.id)}
                      onMoveToToday={() =>
                        void change(without(task.id), () =>
                          calma.tasks.moveToToday(task.id),
                        )
                      }
                    />
                  )}
                </SortableItem>
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <ul className="mt-10 space-y-3">
        {day.thoughts.map((thought, index) => (
          <li
            key={thought.id}
            style={stagger(index)}
            className="animate-blur-in rounded-2xl border border-line bg-card px-5 py-4 font-serif motion-reduce:animate-none"
          >
            <time className="mb-1 block font-sans text-xs text-muted">
              {thought.time}
            </time>
            {thought.text}
            {thought.emotions.length > 0 && (
              <span className="mt-1 block font-sans text-sm text-muted">
                {thought.emotions
                  .map((e) => t(`thought.emotions.${e}`))
                  .join(", ")}
              </span>
            )}
            <button
              type="button"
              aria-pressed={thought.toDiscuss}
              onClick={() => void toggleToDiscuss(thought)}
              className={clsx(
                "mt-3 inline-block rounded-full border px-3 py-1 font-sans text-xs transition-[background-color,border-color,color,transform] duration-300 active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50",
                thought.toDiscuss
                  ? "border-sage bg-sage/15 text-sage"
                  : "border-line text-muted",
              )}
            >
              {t("thought.toDiscuss")}
            </button>
          </li>
        ))}
      </ul>
      {isToday && <BackupReminder />}
      {deleted && (
        <UndoBar
          key={deleted.id}
          message={t("undo.deleted", { title: deleted.title })}
          onUndo={() => handleUndo(deleted)}
          onDismiss={() => setDeleted(null)}
        />
      )}
    </section>
  );
}

/** A list item that can be dragged by its handle (pointer, touch or keyboard). */
function SortableItem({
  id,
  index,
  handleLabel,
  children,
}: {
  id: string;
  index: number;
  handleLabel: string;
  children: (dragHandle: ReactNode) => ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={clsx(
        isDragging && "relative z-10 rounded-xl bg-card shadow-lg",
      )}
    >
      {/* The blur-in lives on an inner box: the item's own transform belongs to dragging. */}
      <div
        style={stagger(index)}
        className="animate-blur-in motion-reduce:animate-none"
      >
        {children(
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={handleLabel}
            className="shrink-0 cursor-grab touch-none rounded px-1 text-muted hover:bg-line/50"
          >
            ⋮⋮
          </button>,
        )}
      </div>
    </li>
  );
}
