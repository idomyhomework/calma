import type Dexie from "dexie";
import type { Clock } from "./calma";

const APP_MARKER = "calma";
const FORMAT_VERSION = 1;

const SETTINGS_TABLE = "settings";
const LAST_EXPORTED_AT = "lastExportedAt";
const REMINDER_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export type BackupImportReason = "corrupt" | "notCalma" | "newerVersion";

export class BackupImportError extends Error {
  readonly reason: BackupImportReason;

  constructor(reason: BackupImportReason, options?: ErrorOptions) {
    super(`This Backup can't be imported: ${reason}`, options);
    this.name = "BackupImportError";
    this.reason = reason;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Checks the whole file before any data is touched; returns its tables. */
function parseBackup(
  text: string,
  knownTables: string[],
): BackupFile["tables"] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (cause) {
    throw new BackupImportError("corrupt", { cause });
  }

  if (!isRecord(data) || data.app !== APP_MARKER) {
    throw new BackupImportError("notCalma");
  }
  const { formatVersion, exportedAt, tables } = data;
  if (!Number.isInteger(formatVersion) || typeof exportedAt !== "string") {
    throw new BackupImportError("corrupt");
  }
  if ((formatVersion as number) > FORMAT_VERSION) {
    throw new BackupImportError("newerVersion");
  }
  if (!isRecord(tables)) throw new BackupImportError("corrupt");

  return Object.fromEntries(
    Object.entries(tables).map(([name, rows]) => {
      if (!knownTables.includes(name)) {
        throw new BackupImportError("newerVersion");
      }
      if (!Array.isArray(rows)) throw new BackupImportError("corrupt");
      return [name, rows];
    }),
  );
}

interface BackupFile {
  app: typeof APP_MARKER;
  formatVersion: number;
  exportedAt: string;
  tables: Record<string, unknown[]>;
}

/** Works over every table of db, so tables added later are backed up too. */
export function createBackup(db: Dexie, clock: Clock) {
  const settings = db.table<{ key: string; value: unknown }, string>(
    SETTINGS_TABLE,
  );

  async function lastExportedAt(): Promise<Date | null> {
    const value = (await settings.get(LAST_EXPORTED_AT))?.value;
    return typeof value === "string" ? new Date(value) : null;
  }

  /** Settings alone are not something a person would miss. */
  async function hasData(): Promise<boolean> {
    const counts = await Promise.all(
      db.tables
        .filter((table) => table.name !== SETTINGS_TABLE)
        .map((table) => table.count()),
    );
    return counts.some((count) => count > 0);
  }

  return {
    lastExportedAt,

    /** Due 7 days after the last export, or as soon as there is data and no export yet. */
    async reminderDue(): Promise<boolean> {
      const last = await lastExportedAt();
      if (!last) return hasData();
      return clock.now().getTime() - last.getTime() >= REMINDER_AFTER_MS;
    },

    async export(): Promise<Blob> {
      const exportedAt = clock.now().toISOString();
      const tables = await db.transaction("rw", db.tables, async () => {
        // Written before reading, so the file carries its own export time.
        await settings.put({ key: LAST_EXPORTED_AT, value: exportedAt });
        const entries = await Promise.all(
          db.tables.map(async (table) => [table.name, await table.toArray()]),
        );
        return Object.fromEntries(entries) as BackupFile["tables"];
      });
      const file: BackupFile = {
        app: APP_MARKER,
        formatVersion: FORMAT_VERSION,
        exportedAt,
        tables,
      };
      return new Blob([JSON.stringify(file)], { type: "application/json" });
    },

    /** Replaces all data with the file's, in one transaction; on any failure nothing changes. */
    async import(file: Blob): Promise<void> {
      const tables = parseBackup(
        await file.text(),
        db.tables.map((table) => table.name),
      );
      try {
        await db.transaction("rw", db.tables, async () => {
          for (const table of db.tables) {
            await table.clear();
            await table.bulkAdd(tables[table.name] ?? []);
          }
        });
      } catch (cause) {
        throw new BackupImportError("corrupt", { cause });
      }
    },
  };
}
