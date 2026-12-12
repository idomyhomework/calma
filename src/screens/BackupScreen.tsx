import { useEffect, useState, type ChangeEvent } from "react";
import { BackupImportError, type BackupImportReason } from "../core/backup";
import { useTranslation } from "react-i18next";
import { calma } from "../app/calma";
import { formatDate } from "../i18n/format";

const REVOKE_AFTER_MS = 60_000;

type Status =
  | "exported"
  | "exportFailed"
  | "imported"
  | "importFailed"
  | BackupImportReason;

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Revoking at once can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
}

export function BackupScreen() {
  const { t, i18n } = useTranslation();
  // undefined: not read yet; null: never exported.
  const [lastExportedAt, setLastExportedAt] = useState<Date | null>();
  const [status, setStatus] = useState<Status | null>(null);
  // Chosen but not imported yet: the person is reading the warning.
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  useEffect(() => {
    let ignore = false;
    void calma.backup.lastExportedAt().then((stored) => {
      if (!ignore) setLastExportedAt(stored);
    });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleExport() {
    setStatus(null);
    try {
      const file = await calma.backup.export();
      download(file, `calma-backup-${calma.days.today()}.json`);
      setLastExportedAt(await calma.backup.lastExportedAt());
      setStatus("exported");
    } catch {
      setStatus("exportFailed");
    }
  }

  function handlePick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Cleared so that picking the same file again still fires a change.
    event.target.value = "";
    if (!file) return;
    setStatus(null);
    setPickedFile(file);
  }

  async function handleImport(file: File) {
    setIsImporting(true);
    try {
      await calma.backup.import(file);
      setLastExportedAt(await calma.backup.lastExportedAt());
      setStatus("imported");
    } catch (error) {
      setStatus(
        error instanceof BackupImportError ? error.reason : "importFailed",
      );
    } finally {
      setPickedFile(null);
      setIsImporting(false);
    }
  }

  if (lastExportedAt === undefined) return null;

  return (
    <section className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-2xl">{t("backup.title")}</h1>
      <p className="mt-4 font-serif">{t("backup.intro")}</p>
      <p className="mt-2 text-sm text-muted">{t("backup.privacy")}</p>

      <button
        type="button"
        onClick={() => void handleExport()}
        className="mt-6 rounded-lg border border-line bg-card px-4 py-2 hover:bg-line/50"
      >
        {t("backup.export")}
      </button>
      <p className="mt-2 text-sm text-muted">
        {lastExportedAt
          ? t("backup.lastExport", {
              date: formatDate(lastExportedAt, i18n.language),
            })
          : t("backup.never")}
      </p>
      {pickedFile ? (
        <div className="mt-8 rounded-lg border border-line bg-card p-4">
          <p role="alert" className="break-words font-serif">
            {t("backup.importWarning", { name: pickedFile.name })}
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={isImporting}
              onClick={() => void handleImport(pickedFile)}
              className="rounded-lg border border-line bg-paper px-4 py-2 hover:bg-line/50 disabled:opacity-50"
            >
              {t("backup.replace")}
            </button>
            <button
              type="button"
              disabled={isImporting}
              onClick={() => setPickedFile(null)}
              className="rounded-lg px-4 py-2 text-muted hover:bg-line/50 disabled:opacity-50"
            >
              {t("backup.cancel")}
            </button>
          </div>
        </div>
      ) : (
        <label className="mt-8 inline-block cursor-pointer rounded-lg border border-line bg-card px-4 py-2 focus-within:ring-2 focus-within:ring-sage/50 hover:bg-line/50">
          {t("backup.import")}
          <input
            type="file"
            accept=".json,application/json"
            onChange={handlePick}
            className="sr-only"
          />
        </label>
      )}
      <p role="status" className="mt-6 font-serif">
        {status && t(`backup.status.${status}`)}
      </p>
    </section>
  );
}
