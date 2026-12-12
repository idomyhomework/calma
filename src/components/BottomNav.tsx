import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { calma } from "../app/calma";

export type Tab = "today" | "calendar" | "goals" | "sessions";

const TABS: { tab: Tab; href: string }[] = [
  { tab: "today", href: "/" },
  { tab: "calendar", href: "/calendar" },
  { tab: "goals", href: "/goals" },
  { tab: "sessions", href: "/sessions" },
];

/** A Day other than today is reached through the Calendar. */
function currentTab(path: string): Tab {
  if (path.startsWith("/day/")) {
    return path === `/day/${calma.days.today()}` ? "today" : "calendar";
  }
  if (path.startsWith("/calendar") || path === "/backup") return "calendar";
  return TABS.find(({ href }) => href === path)?.tab ?? "today";
}

export function BottomNav() {
  const { t } = useTranslation();
  const [path] = useLocation();
  const current = currentTab(path);

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-xl">
        {TABS.map(({ tab, href }) => (
          <li key={tab} className="flex-1">
            <Link
              href={href}
              aria-current={tab === current ? "page" : undefined}
              className={clsx(
                "block py-3 text-center text-sm",
                tab === current ? "font-semibold text-sage" : "text-muted",
              )}
            >
              {t(`nav.${tab}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
