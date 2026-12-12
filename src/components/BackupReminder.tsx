import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { calma } from "../app/calma";

/** A quiet invitation to make a Backup; shows nothing until one is due. */
export function BackupReminder() {
  const { t } = useTranslation();
  const [isDue, setIsDue] = useState(false);

  useEffect(() => {
    let ignore = false;
    void calma.backup.reminderDue().then((due) => {
      if (!ignore) setIsDue(due);
    });
    return () => {
      ignore = true;
    };
  }, []);

  if (!isDue) return null;

  return (
    <Link
      href="/backup"
      className="mt-8 block rounded-lg border border-line bg-card px-4 py-3 font-serif text-muted hover:bg-line/50"
    >
      {t("backup.reminder")}
    </Link>
  );
}
