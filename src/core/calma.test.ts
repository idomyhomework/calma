import { describe, it, expect } from "vitest";
import {
  createCalma,
  type Clock,
  type Day,
  type Emotion,
  type MoodValue,
} from "./calma";
import { addDays, type Weekday } from "./dates";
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

describe("Now", () => {
  it.each([
    {
      timeZone: "Europe/Madrid",
      instant: "2026-12-08T10:00:00Z",
      expected: "11:00",
    },
    {
      timeZone: "Europe/Moscow",
      instant: "2026-12-08T23:30:00Z",
      expected: "02:30",
    },
  ])(
    "is the local time in $timeZone at $instant",
    ({ timeZone, instant, expected }) => {
      const calma = makeCalma({ now: () => new Date(instant), timeZone });

      expect(calma.days.now()).toBe(expected);
    },
  );
});

describe("Mood Check-in", () => {
  const date = "2026-12-03"; // not today on purpose: any Day can have one

  it("a Day without a Mood Check-in reads as having none", async () => {
    const calma = makeCalma();

    const day = await calma.days.read(date);

    expect(day.moodCheckIn).toBeNull();
  });

  it("a Mood Check-in set on a Day is read back with that Day", async () => {
    const calma = makeCalma();

    await calma.moodCheckIns.set(date, 4);
    const day = await calma.days.read(date);

    expect(day.moodCheckIn).toBe(4);
  });

  it("setting it again changes it and leaves other Days alone", async () => {
    const calma = makeCalma();
    await calma.moodCheckIns.set(date, 2);
    await calma.moodCheckIns.set("2026-12-04", 1);

    await calma.moodCheckIns.set(date, 5);

    expect((await calma.days.read(date)).moodCheckIn).toBe(5);
    expect((await calma.days.read("2026-12-04")).moodCheckIn).toBe(1);
  });

  it("a cleared Mood Check-in leaves the Day without one", async () => {
    const calma = makeCalma();
    await calma.moodCheckIns.set(date, 3);

    await calma.moodCheckIns.clear(date);

    expect((await calma.days.read(date)).moodCheckIn).toBeNull();
  });

  it.each([0, 6, 2.5])("a Mood Check-in of %s is refused", async (value) => {
    const calma = makeCalma();

    await expect(
      calma.moodCheckIns.set(date, value as MoodValue),
    ).rejects.toThrow("1–5");
  });

  it("today can have a Mood Check-in", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await calma.moodCheckIns.set(today, 3);

    expect((await calma.days.read(today)).moodCheckIn).toBe(3);
  });

  it("a Day after today can't have a Mood Check-in yet", async () => {
    const calma = makeCalma();

    await expect(calma.moodCheckIns.set("2026-12-09", 3)).rejects.toThrow(
      "after today",
    );
  });
});

describe("Month summary", () => {
  it("holds the Mood Check-ins of that month's Days only", async () => {
    const calma = makeCalma();
    await calma.moodCheckIns.set("2026-10-31", 2);
    await calma.moodCheckIns.set("2026-11-01", 3);
    await calma.moodCheckIns.set("2026-11-30", 5);
    await calma.moodCheckIns.set("2026-12-01", 1);

    const summary = await calma.months.read("2026-11");

    expect(summary).toEqual({
      month: "2026-11",
      moodCheckIns: { "2026-11-01": 3, "2026-11-30": 5 },
    });
  });

  it("shows a changed Mood Check-in once and leaves out a cleared one", async () => {
    const calma = makeCalma();
    await calma.moodCheckIns.set("2026-12-05", 2);
    await calma.moodCheckIns.set("2026-12-05", 4);
    await calma.moodCheckIns.set("2026-12-06", 1);
    await calma.moodCheckIns.clear("2026-12-06");

    const summary = await calma.months.read("2026-12");

    expect(summary.moodCheckIns).toEqual({ "2026-12-05": 4 });
  });

  it("a month without Mood Check-ins has an empty summary", async () => {
    const calma = makeCalma();

    const summary = await calma.months.read("2026-12");

    expect(summary.moodCheckIns).toEqual({});
  });
});

describe("Week start setting", () => {
  it("follows the device until a week start is chosen", async () => {
    const calma = makeCalma();

    expect(await calma.settings.weekStart()).toBeNull();
  });

  it("a chosen week start is kept", async () => {
    const calma = makeCalma();

    await calma.settings.setWeekStart(7);

    expect(await calma.settings.weekStart()).toBe(7);
  });

  it("choosing none goes back to following the device", async () => {
    const calma = makeCalma();
    await calma.settings.setWeekStart(7);

    await calma.settings.setWeekStart(null);

    expect(await calma.settings.weekStart()).toBeNull();
  });

  it.each([0, 8, 1.5])("a week start of %s is refused", async (value) => {
    const calma = makeCalma();

    await expect(calma.settings.setWeekStart(value as Weekday)).rejects.toThrow(
      "1–7",
    );
  });
});

describe("Thoughts lifecycle", () => {
  it("Thought that was captured today appears on the day it was captured", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await calma.thoughts.capture({
      date: today,
      time: "10:30",
      text: "Started today with great energy.",
      valence: "good",
    });

    const day = await calma.days.read(today);

    expect(day.thoughts).toEqual([
      expect.objectContaining({
        date: today,
        time: "10:30",
        text: "Started today with great energy.",
        valence: "good",
      }),
    ]);
  });
  it("a Thought captured without a time gets the current time", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await calma.thoughts.capture({
      date: today,
      text: "Started the day with great energy.",
      valence: "good",
    });

    const day = await calma.days.read(today);

    expect(day.thoughts).toEqual([
      expect.objectContaining({
        date: today,
        time: "11:00",
        text: "Started the day with great energy.",
        valence: "good",
      }),
    ]);
  });

  it("a Day after today can't have any Thoughts yet", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await expect(
      calma.thoughts.capture({
        date: addDays(today, 2),
        text: "Started the day with great energy.",
        valence: "good",
      }),
    ).rejects.toThrow("after today");
  });
  it("a Thought captured in the past appears on that Day", async () => {
    const calma = makeCalma();
    const pastDay = addDays(calma.days.today(), -3);

    await calma.thoughts.capture({
      date: pastDay,
      time: "10:30",
      text: "Started today with bad energy.",
      valence: "hard",
    });

    const day = await calma.days.read(pastDay);

    expect(day.thoughts).toEqual([
      expect.objectContaining({
        date: pastDay,
        time: "10:30",
        text: "Started today with bad energy.",
        valence: "hard",
      }),
    ]);
  });

  it("the Thoughts go in ascending order (from morning to evening)", async () => {
    const calma = makeCalma();
    const today = calma.days.today();

    await calma.thoughts.capture({
      date: today,
      time: "15:00",
      text: "Felt guilty after I smoked a cigarette.",
      valence: "hard",
    });

    await calma.thoughts.capture({
      date: today,
      time: "08:00",
      text: "Finally woke up early.",
      valence: "good",
    });

    const day = await calma.days.read(today);

    expect(day.thoughts.map((thought) => thought.time)).toEqual([
      "08:00",
      "15:00",
    ]);
  });

  it("Emotion saves with the thought", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.thoughts.capture({
      date: today,
      time: "08:00",
      text: "Finally woke up early.",
      emotions: ["joy", "anger"],
      valence: "good",
    });

    const day = await calma.days.read(today);
    expect(day.thoughts).toEqual([
      expect.objectContaining({
        date: today,
        time: "08:00",
        text: "Finally woke up early.",
        emotions: ["joy", "anger"],
        valence: "good",
      }),
    ]);
  });
  it.each(["fear", "happiness"])(
    "an Emotion %s that is not in the list is refused",
    async (value) => {
      const calma = makeCalma();
      const today = calma.days.today();
      await expect(
        calma.thoughts.capture({
          date: today,
          time: "09:00",
          text: "Emotion check in",
          emotions: [value as Emotion],
          valence: "good",
        }),
      ).rejects.toThrow("Emotion");
    },
  );
  it("User is able to edit a Thought", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const thought = await calma.thoughts.capture({
      date: today,
      time: "09:00",
      text: "Emotion check in",
      emotions: ["joy"],
      valence: "good",
    });
    await calma.thoughts.edit(thought.id, {
      text: "Emotion check in edit",
      emotions: ["hope", "gratitude"],
    });
    const day = await calma.days.read(today);
    expect(day.thoughts[0]).toMatchObject({
      date: today,
      time: "09:00",
      text: "Emotion check in edit",
      emotions: ["hope", "gratitude"],
      valence: "good",
    });
  });

  it("User can not add an emotion that is not listed.", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const thought = await calma.thoughts.capture({
      date: today,
      time: "09:00",
      text: "Emotion check in",
      emotions: ["joy"],
      valence: "good",
    });
    await expect(
      calma.thoughts.edit(thought.id, {
        emotions: ["fear" as Emotion, "gratitude"],
      }),
    ).rejects.toThrow("Emotion");
  });
  it("New Thought has toDiscuss set to false by default.", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.thoughts.capture({
      date: today,
      time: "09:00",
      text: "Emotion check in",
      emotions: ["joy"],
      valence: "good",
    });
    const day = await calma.days.read(today);
    expect(day.thoughts[0].toDiscuss).toEqual(false);
  });
  it("Thought edit accepts toDiscuss true", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    const thought = await calma.thoughts.capture({
      date: today,
      time: "09:00",
      text: "Emotion check in",
      emotions: ["joy"],
      valence: "good",
    });
    await calma.thoughts.edit(thought.id, { toDiscuss: true });
    const day = await calma.days.read(today);
    expect(day.thoughts[0].toDiscuss).toEqual(true);
    await calma.thoughts.edit(thought.id, { toDiscuss: false });
    const dayRefresh = await calma.days.read(today);
    expect(dayRefresh.thoughts[0].toDiscuss).toEqual(false);
  });

  it("a Thought can be captured marked To discuss", async () => {
    const calma = makeCalma();
    const today = calma.days.today();
    await calma.thoughts.capture({
      date: today,
      time: "09:00",
      text: "Emotion check in",
      emotions: ["joy"],
      valence: "good",
      toDiscuss: true,
    });
    const day = await calma.days.read(today);
    expect(day.thoughts[0].toDiscuss).toEqual(true);
  });

  it.each(["", "9:00", "24:00", "abc"])(
    "Incorrect time format gets rejected.",
    async (value) => {
      const calma = makeCalma();
      const today = calma.days.today();
      await expect(
        calma.thoughts.capture({
          date: today,
          time: value,
          text: "Emotion check in",
          valence: "good",
        }),
      ).rejects.toThrow("Time");
    },
  );

  it("editing a Thought that doesn't exist is refused", async () => {
    const calma = makeCalma();

    await expect(
      calma.thoughts.edit("no-such-id", { toDiscuss: true }),
    ).rejects.toThrow();
  });
});
