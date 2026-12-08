import Dexie, { type EntityTable } from "dexie";

/** Local calendar date, 'YYYY-MM-DD'. */
export type DateKey = string;

export interface Clock {
  now(): Date;
  timeZone: string;
}

export type TaskStatus = "open" | "done";

export interface Task {
  id: string;
  date: DateKey;
  title: string;
  status: TaskStatus;
  order: number;
}

export interface Day {
  date: DateKey;
  tasks: Task[];
}

class CalmaDb extends Dexie {
  tasks!: EntityTable<Task, "id">;

  constructor(name: string) {
    super(name);
    this.version(1).stores({ tasks: "id, [date+order]" });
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

  return {
    days: {
      today(): DateKey {
        return localDateKey(clock.now(), clock.timeZone);
      },

      async read(date: DateKey): Promise<Day> {
        const tasks = await tasksOn(date).toArray();
        return { date, tasks };
      },
    },

    tasks: {
      async add(date: DateKey, title: string): Promise<Task> {
        return db.transaction("rw", db.tasks, async () => {
          const last = await tasksOn(date).last();
          const task: Task = {
            id: crypto.randomUUID(),
            date,
            title,
            status: "open",
            order: (last?.order ?? -1) + 1,
          };
          await db.tasks.add(task);
          return task;
        });
      },

      async markDone(id: string): Promise<void> {
        await db.tasks.update(id, { status: "done" });
      },
    },
  };
}
