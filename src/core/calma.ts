import Dexie, { type EntityTable } from "dexie";

/** Local calendar date, 'YYYY-MM-DD'. */
export type DateKey = string;

export interface Clock {
  now(): Date;
  timeZone: string;
}

export type TaskStatus = "open" | "done" | "letGo";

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

  function today(): DateKey {
    return localDateKey(clock.now(), clock.timeZone);
  }

  async function nextOrder(date: DateKey): Promise<number> {
    const last = await tasksOn(date).last();
    return (last?.order ?? -1) + 1;
  }

  return {
    days: {
      today,

      async read(date: DateKey): Promise<Day> {
        const tasks = await tasksOn(date).toArray();
        return { date, tasks };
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
  };
}
