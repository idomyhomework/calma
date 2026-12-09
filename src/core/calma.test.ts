import { describe, it, expect } from "vitest";
import { createCalma, type Clock, type Day } from "./calma";
const clock = {
  now: () => new Date("2026-12-08T10:00:00Z"),
  timeZone: "Europe/Madrid",
};

const titles = (day: Day) => day.tasks.map((task) => task.title);

describe("Task lifecycle", () => {
  it("editing a Task changes its title and keeps its place and status", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.tasks.add(today, "Первое");
    const task = await calma.tasks.add(today, "Позвнить маме");
    await calma.tasks.add(today, "Третье");

    await calma.tasks.edit(task.id, "Позвонить маме");
    const day = await calma.days.read(today);

    expect(titles(day)).toEqual(["Первое", "Позвонить маме", "Третье"]);
    expect(day.tasks[1]).toMatchObject({ id: task.id, status: "open" });
  });

  it("a Task let go stays on its Day as let go", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const task = await calma.tasks.add(today, "Разобрать шкаф");

    await calma.tasks.letGo(task.id);
    const day = await calma.days.read(today);

    expect(day.tasks).toEqual([
      expect.objectContaining({ id: task.id, status: "letGo" }),
    ]);
  });

  it.each(["markDone", "letGo"] as const)(
    "a Task can be reopened after %s",
    async (action) => {
      const calma = makeCalma();
      const today = calma.days.today();
      const task = await calma.tasks.add(today, "Написать письмо");
      await calma.tasks[action](task.id);

      await calma.tasks.reopen(task.id);
      const day = await calma.days.read(today);

      expect(day.tasks).toEqual([
        expect.objectContaining({ id: task.id, status: "open" }),
      ]);
    },
  );

  it("a deleted Task leaves its Day and can be restored to its place", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.tasks.add(today, "Один");
    const task = await calma.tasks.add(today, "Два");
    await calma.tasks.add(today, "Три");

    const deleted = await calma.tasks.delete(task.id);
    expect(titles(await calma.days.read(today))).toEqual(["Один", "Три"]);

    await calma.tasks.restore(deleted);
    expect(titles(await calma.days.read(today))).toEqual([
      "Один",
      "Два",
      "Три",
    ]);
  });

  it("Tasks on a Day can be reordered", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const a = await calma.tasks.add(today, "A");
    const b = await calma.tasks.add(today, "B");
    const c = await calma.tasks.add(today, "C");

    await calma.tasks.reorder([c.id, a.id, b.id]);

    expect(titles(await calma.days.read(today))).toEqual(["C", "A", "B"]);
  });

  it("unfinished Tasks on a past Day stay there", async () => {
    const calma = makeCalma();
    await calma.tasks.add("2026-12-05", "Купить хлеб");

    expect(titles(await calma.days.read("2026-12-05"))).toEqual([
      "Купить хлеб",
    ]);
    expect(titles(await calma.days.read(calma.days.today()))).toEqual([]);
  });
});

describe("Move to today", () => {
  it("moves an unfinished Task from a past Day to the end of today", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.tasks.add(today, "Уже сегодня");
    const task = await calma.tasks.add("2026-12-05", "Купить хлеб");

    await calma.tasks.moveToToday(task.id);

    expect(titles(await calma.days.read("2026-12-05"))).toEqual([]);
    expect(titles(await calma.days.read(today))).toEqual([
      "Уже сегодня",
      "Купить хлеб",
    ]);
  });

  it.each([
    { case: "a done Task", date: "2026-12-05", action: "markDone" },
    { case: "a let-go Task", date: "2026-12-05", action: "letGo" },
    { case: "a Task already on today", date: "2026-12-08", action: null },
    { case: "a Task on a future Day", date: "2026-12-09", action: null },
  ] as const)("refuses $case", async ({ date, action }) => {
    const calma = makeCalma();
    const task = await calma.tasks.add(date, "Что-то");
    if (action) await calma.tasks[action](task.id);

    await expect(calma.tasks.moveToToday(task.id)).rejects.toThrow();
    expect(titles(await calma.days.read(date))).toEqual(["Что-то"]);
  });
});

function makeCalma(withClock: Clock = clock) {
  return createCalma({
    dbName: `calma-test-${crypto.randomUUID()}`,
    clock: withClock,
  });
}

describe("Tasks on Today", () => {
  it("a Task added to today shows up on that Day as open", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await calma.tasks.add(today, "Позвонить маме");
    const day = await calma.days.read(today);

    expect(day.date).toBe("2026-12-08");
    expect(day.tasks).toEqual([
      expect.objectContaining({ title: "Позвонить маме", status: "open" }),
    ]);
  });
  it("a Task marked done stays on its Day as done", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const task = await calma.tasks.add(today, "Погулять 20 минут");

    await calma.tasks.markDone(task.id);
    const day = await calma.days.read(today);

    expect(day.tasks).toEqual([
      expect.objectContaining({ id: task.id, status: "done" }),
    ]);
  });
  it("Tasks on a Day keep the order they were added in", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    for (const title of ["Один", "Два", "Три", "Четыре", "Пять"]) {
      await calma.tasks.add(today, title);
    }
    const day = await calma.days.read(today);

    expect(day.tasks.map((task) => task.title)).toEqual([
      "Один",
      "Два",
      "Три",
      "Четыре",
      "Пять",
    ]);
  });
});

describe("Today", () => {
  it.each([
    {
      timeZone: "Europe/Moscow",
      instant: "2026-12-08T23:30:00Z",
      expected: "2026-12-09",
    },
    {
      timeZone: "America/Mexico_City",
      instant: "2026-12-09T03:00:00Z",
      expected: "2026-12-08",
    },
  ])(
    "is the local date in $timeZone at $instant",
    ({ timeZone, instant, expected }) => {
      const calma = makeCalma({ now: () => new Date(instant), timeZone });

      expect(calma.days.today()).toBe(expected);
    },
  );
});
