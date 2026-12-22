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
      className="mt-10 block rounded-2xl border border-line bg-card px-5 py-4 font-serif text-muted transition-colors duration-200 hover:bg-line/50"
    >
      {t("backup.reminder")}
    </Link>
  );
}
