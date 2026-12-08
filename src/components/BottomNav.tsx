import clsx from "clsx";
import { useTranslation } from "react-i18next";

export const TABS = ["today", "calendar", "goals", "sessions"] as const;
export type Tab = (typeof TABS)[number];

interface BottomNavProps {
  current: Tab;
  onSelect: (tab: Tab) => void;
}

export function BottomNav({ current, onSelect }: BottomNavProps) {
  const { t } = useTranslation();

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((tab) => (
          <li key={tab} className="flex-1">
            <button
              type="button"
              onClick={() => onSelect(tab)}
              aria-current={tab === current ? "page" : undefined}
              className={clsx(
                "w-full py-3 text-sm",
                tab === current ? "font-semibold text-sage" : "text-muted",
              )}
            >
              {t(`nav.${tab}`)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
