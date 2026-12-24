import Dexie, { type EntityTable } from "dexie";
import { isWeekday, type MonthKey, type Weekday } from "./dates";
import { createBackup } from "./backup";

/** Local calendar date, 'YYYY-MM-DD'. */
export type DateKey = string;

export interface Clock {
  now(): Date;
  timeZone: string;
}

export type TaskStatus = "open" | "done" | "letGo";

export const MOOD_VALUES = [1, 2, 3, 4, 5] as const;
export type MoodValue = (typeof MOOD_VALUES)[number];

export function isMoodValue(value: unknown): value is MoodValue {
  return (MOOD_VALUES as readonly unknown[]).includes(value);
}

export interface MoodCheckIn {
  date: DateKey;
  value: MoodValue;
}

interface Setting {
  key: string;
  value: unknown;
}

export interface Task {
  id: string;
  date: DateKey;
  title: string;
  status: TaskStatus;
  order: number;
}

export const EMOTIONS = [
  "anxiety",
  "sadness",
  "anger",
  "shame",
  "loneliness",
  "tiredness",
  "joy",
  "calm",
  "gratitude",
  "pride",
  "hope",
] as const;

export type Emotion = (typeof EMOTIONS)[number];

export function isEmotion(value: string): value is Emotion {
  return (EMOTIONS as readonly string[]).includes(value);
}

export type Valence = "hard" | "good";

export interface Thought {
  id: string;
  date: DateKey;
  time: string;
  text: string;
  emotions: Emotion[];
  valence: Valence;
  toDiscuss: boolean;
}

type ThoughtChanges = Partial<Omit<Thought, "id" | "date">>;

export interface Day {
  date: DateKey;
  tasks: Task[];
  thoughts: Thought[];
  moodCheckIn: MoodValue | null;
}

export interface MonthSummary {
  month: MonthKey;
  moodCheckIns: Record<DateKey, MoodValue>;
}

const WEEK_START = "weekStart";

class CalmaDb extends Dexie {
  tasks!: EntityTable<Task, "id">;
  thoughts!: EntityTable<Thought, "id">;
  moodCheckIns!: EntityTable<MoodCheckIn, "date">;
  settings!: EntityTable<Setting, "key">;

  constructor(name: string) {
    super(name);
    this.version(1).stores({ tasks: "id, [date+order]" });
    this.version(2).stores({
      tasks: "id, [date+order]",
      moodCheckIns: "date",
    });
    this.version(3).stores({
      tasks: "id, [date+order]",
      moodCheckIns: "date",
      settings: "key",
    });
    this.version(4).stores({
      tasks: "id, [date+order]",
      moodCheckIns: "date",
      settings: "key",
      thoughts: "id, [date+time]",
    });
  }
}

function localDateKey(instant: Date, timeZone: string): DateKey {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function localTime(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value;

  return `${part("hour")}:${part("minute")}`; // "HH:MM"
}

export function createCalma({
  dbName,
  clock,
}: {
  dbName: string;
  clock: Clock;
}) {
  const db = new CalmaDb(dbName);

  function tasksOn(date: DateKey) {
    return db.tasks
      .where("[date+order]")
      .between([date, Dexie.minKey], [date, Dexie.maxKey]);
  }

  function thoughtsOn(date: DateKey) {
    return db.thoughts
      .where("[date+time]")
      .between([date, Dexie.minKey], [date, Dexie.maxKey]);
  }

  function today(): DateKey {
    return localDateKey(clock.now(), clock.timeZone);
  }
  function now(): string {
    return localTime(clock.now(), clock.timeZone);
  }

  async function nextOrder(date: DateKey): Promise<number> {
    const last = await tasksOn(date).last();
    return (last?.order ?? -1) + 1;
  }

  return {
    days: {
      today,
      now,
      async read(date: DateKey): Promise<Day> {
        const [tasks, thoughts, checkIn] = await Promise.all([
          tasksOn(date).toArray(),
          thoughtsOn(date).toArray(),
          db.moodCheckIns.get(date),
        ]);
        return { date, tasks, thoughts, moodCheckIn: checkIn?.value ?? null };
      },
    },

    tasks: {
      async add(date: DateKey, title: string): Promise<Task> {
        return db.transaction("rw", db.tasks, async () => {
          const task: Task = {
            id: crypto.randomUUID(),
            date,
            title,
            status: "open",
            order: await nextOrder(date),
          };
          await db.tasks.add(task);
          return task;
        });
      },

      async markDone(id: string): Promise<void> {
        await db.tasks.update(id, { status: "done" });
      },

      async edit(id: string, title: string): Promise<void> {
        await db.tasks.update(id, { title });
      },

      async letGo(id: string): Promise<void> {
        await db.tasks.update(id, { status: "letGo" });
      },

      async reopen(id: string): Promise<void> {
        await db.tasks.update(id, { status: "open" });
      },

      /** Removes a Task and returns it, so the UI can offer Undo via restore. */
      async delete(id: string): Promise<Task> {
        return db.transaction("rw", db.tasks, async () => {
          const task = await db.tasks.get(id);
          if (!task) throw new Error(`No Task ${id}`);
          await db.tasks.delete(id);
          return task;
        });
      },

      async restore(task: Task): Promise<void> {
        await db.tasks.add(task);
      },

      /** Rewrites order 0…n following orderedIds (all Tasks of one Day). */
      async reorder(orderedIds: string[]): Promise<void> {
        await db.tasks.bulkUpdate(
          orderedIds.map((id, order) => ({ key: id, changes: { order } })),
        );
      },

      /** Only an open Task from a Day before today; it goes to the end of today. */
      async moveToToday(id: string): Promise<void> {
        const target = today();
        await db.transaction("rw", db.tasks, async () => {
          const task = await db.tasks.get(id);
          if (!task || task.status !== "open" || task.date >= target) {
            throw new Error(`Task ${id} cannot move to today`);
          }
          await db.tasks.update(id, {
            date: target,
            order: await nextOrder(target),
          });
        });
      },
    },

    thoughts: {
      async capture({
        date,
        time,
        text,
        emotions,
        valence,
        toDiscuss,
      }: {
        date: DateKey;
        time?: string;
        text: string;
        emotions?: Emotion[];
        valence: Valence;
        toDiscuss?: boolean;
      }): Promise<Thought> {
        if (date > today()) {
          throw new Error(
            `A Thought can't be captured on ${date}, a Day after today`,
          );
        }
        if (!(emotions ?? []).every(isEmotion)) {
          throw new Error("Captured Emotion is not in the list.");
        }

        if (time !== undefined && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
          throw new Error(`Time must be HH:MM, got "${time}"`);
        }
        const thought: Thought = {
          id: crypto.randomUUID(),
          date,
          time: time ?? now(),
          text,
          emotions: emotions ?? [],
          valence,
          toDiscuss: toDiscuss ?? false,
        };
        await db.thoughts.add(thought);
        return thought;
      },

      async edit(id: string, changes: ThoughtChanges): Promise<void> {
        if (!(changes.emotions ?? []).every(isEmotion)) {
          throw new Error("Captured Emotion is not in the list.");
        }
        const updatedThought = await db.thoughts.update(id, changes);
        if (updatedThought === 0) {
          throw new Error(`Thought with id ${id} doesn't exist`);
        }
      },
    },

    moodCheckIns: {
      /** Sets or changes the one Mood Check-in of a Day. */
      async set(date: DateKey, value: MoodValue): Promise<void> {
        if (!isMoodValue(value)) {
          throw new Error(`A Mood Check-in is 1–5, not ${String(value)}`);
        }
        if (date > today()) {
          throw new Error(
            `A Mood Check-in can't be set for ${date}, a Day after today`,
          );
        }
        await db.moodCheckIns.put({ date, value });
      },

      async clear(date: DateKey): Promise<void> {
        await db.moodCheckIns.delete(date);
      },
    },

    months: {
      /** The Mood Check-ins of one month, by date; Days without one are left out. */
      async read(month: MonthKey): Promise<MonthSummary> {
        const checkIns = await db.moodCheckIns
          .where("date")
          .startsWith(`${month}-`)
          .toArray();
        return {
          month,
          moodCheckIns: Object.fromEntries(
            checkIns.map(({ date, value }) => [date, value]),
          ),
        };
      },
    },

    settings: {
      /** The first weekday the person chose, or null to follow the device. */
      async weekStart(): Promise<Weekday | null> {
        const value = (await db.settings.get(WEEK_START))?.value;
        return isWeekday(value) ? value : null;
      },

      /** null forgets the choice, so the week follows the device again. */
      async setWeekStart(weekStart: Weekday | null): Promise<void> {
        if (weekStart === null) {
          await db.settings.delete(WEEK_START);
          return;
        }
        if (!isWeekday(weekStart)) {
          throw new Error(`A week start is 1–7, not ${String(weekStart)}`);
        }
        await db.settings.put({ key: WEEK_START, value: weekStart });
      },
    },
    backup: createBackup(db, clock),
  };
}
