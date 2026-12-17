import { describe, it, expect } from "vitest";
import { createCalma, type Clock } from "./calma";
import { BackupImportError, type BackupImportReason } from "./backup";

const clock: Clock = {
  now: () => new Date("2026-12-08T10:00:00Z"),
  timeZone: "Europe/Madrid",
};

function makeCalma(withClock: Clock = clock) {
  return createCalma({
    dbName: `calma-test-${crypto.randomUUID()}`,
    clock: withClock,
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** A clock the test can move forward, shared by every Calma made with it. */
function movableClock(start: string) {
  let now = new Date(start);
  const clock: Clock = { now: () => now, timeZone: "Europe/Madrid" };
  return {
    clock,
    advanceDays(days: number) {
      now = new Date(now.getTime() + days * DAY_MS);
    },
  };
}

type Json = Record<string, unknown>;

const fileOf = (content: unknown) =>
  new Blob([typeof content === "string" ? content : JSON.stringify(content)]);

/** A real Backup to break in different ways; its Task would show if import let it through. */
async function validBackup(): Promise<Json> {
  const source = makeCalma();
  await source.tasks.add(source.days.today(), "Из файла");
  return JSON.parse(await (await source.backup.export()).text()) as Json;
}

const tablesOf = (file: Json) => file.tables as Json;

describe("Backup", () => {
  it("an imported Backup brings back every Task, Mood Check-in and setting, and replaces what was there", async () => {
    const phone = makeCalma();
    const today = phone.days.today();
    const call = await phone.tasks.add(today, "Позвонить маме");
    await phone.tasks.add(today, "Прогулка");
    await phone.tasks.markDone(call.id);
    await phone.moodCheckIns.set("2026-12-01", 4);
    await phone.settings.setWeekStart(7);

    const laptop = makeCalma();
    await laptop.tasks.add("2026-11-30", "Старое дело");
    await laptop.moodCheckIns.set("2026-11-30", 2);

    const file = await phone.backup.export();
    await laptop.backup.import(file);

    expect(await laptop.days.read(today)).toEqual(await phone.days.read(today));
    expect(await laptop.days.read("2026-12-01")).toMatchObject({
      moodCheckIn: 4,
    });
    expect(await laptop.days.read("2026-11-30")).toEqual({
      date: "2026-11-30",
      tasks: [],
      thoughts: [],
      moodCheckIn: null,
    });
    expect(await laptop.settings.weekStart()).toBe(7);
  });
});

const rejections: [string, (valid: Json) => unknown, BackupImportReason][] = [
  ["a file that is not JSON", () => "{ это не json", "corrupt"],
  ["a JSON file from another app", () => ({ notes: [] }), "notCalma"],
  [
    "a Backup from a newer format",
    (valid) => ({ ...valid, formatVersion: 2 }),
    "newerVersion",
  ],
  [
    "a Backup with a table this Calma doesn't know",
    (valid) => ({ ...valid, tables: { ...tablesOf(valid), dreams: [] } }),
    "newerVersion",
  ],
  [
    "a Backup whose table is not a list",
    (valid) => ({ ...valid, tables: { ...tablesOf(valid), tasks: "oops" } }),
    "corrupt",
  ],
  [
    "a Backup with a Task that has no id",
    (valid) => ({
      ...valid,
      tables: { ...tablesOf(valid), tasks: [{ title: "Без id" }] },
    }),
    "corrupt",
  ],
];

it.each(rejections)(
  "%s is refused and existing data stays untouched",
  async (_name, build, reason) => {
    const valid = await validBackup();
    const laptop = makeCalma();
    const today = laptop.days.today();
    await laptop.tasks.add(today, "Моё дело");
    await laptop.moodCheckIns.set(today, 3);
    const before = await laptop.days.read(today);

    const attempt = laptop.backup.import(fileOf(build(valid)));

    await expect(attempt).rejects.toBeInstanceOf(BackupImportError);
    await expect(attempt).rejects.toMatchObject({ reason });
    expect(await laptop.days.read(today)).toEqual(before);
  },
);

describe("Backup reminder", () => {
  it("an empty Calma asks for no Backup", async () => {
    const calma = makeCalma();

    expect(await calma.backup.lastExportedAt()).toBeNull();
    expect(await calma.backup.reminderDue()).toBe(false);
  });

  it("is due once there is something to keep and no Backup yet", async () => {
    const calma = makeCalma();

    await calma.tasks.add(calma.days.today(), "Позвонить маме");

    expect(await calma.backup.reminderDue()).toBe(true);
  });

  it("rests for 7 days after an export", async () => {
    const time = movableClock("2026-12-08T10:00:00Z");
    const calma = makeCalma(time.clock);
    await calma.tasks.add(calma.days.today(), "Позвонить маме");

    await calma.backup.export();
    expect(await calma.backup.lastExportedAt()).toEqual(
      new Date("2026-12-08T10:00:00Z"),
    );
    expect(await calma.backup.reminderDue()).toBe(false);

    time.advanceDays(6);
    expect(await calma.backup.reminderDue()).toBe(false);

    time.advanceDays(1);
    expect(await calma.backup.reminderDue()).toBe(true);
  });

  it("after an import counts from when that Backup was made", async () => {
    const time = movableClock("2026-12-08T10:00:00Z");
    const phone = makeCalma(time.clock);
    await phone.tasks.add(phone.days.today(), "Позвонить маме");
    const file = await phone.backup.export();

    time.advanceDays(3);
    const laptop = makeCalma(time.clock);
    await laptop.backup.import(file);

    expect(await laptop.backup.lastExportedAt()).toEqual(
      new Date("2026-12-08T10:00:00Z"),
    );
    expect(await laptop.backup.reminderDue()).toBe(false);

    time.advanceDays(4);
    expect(await laptop.backup.reminderDue()).toBe(true);
  });
});
