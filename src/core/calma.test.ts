import { describe, it, expect } from "vitest";
import { createCalma, type Clock } from "./calma";
const clock = {
  now: () => new Date("2026-12-08T10:00:00Z"),
  timeZone: "Europe/Madrid",
};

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
