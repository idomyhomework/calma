import clsx from "clsx";
import { useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import {
  CalendarDays,
  MessageCircle,
  Sun,
  Target,
  type LucideIcon,
} from "lucide-react";
import { calma } from "../app/calma";

export type Tab = "today" | "calendar" | "goals" | "sessions";

const TABS: { tab: Tab; href: string; Icon: LucideIcon }[] = [
  { tab: "today", href: "/", Icon: Sun },
  { tab: "calendar", href: "/calendar", Icon: CalendarDays },
  { tab: "goals", href: "/goals", Icon: Target },
  { tab: "sessions", href: "/sessions", Icon: MessageCircle },
];

/** Width of a tab showing only its icon, in px. */
const ICON_TAB = 48;
/** Space between the icon and the label of the current tab. */
const LABEL_GAP = 8;
/** Space between tabs, matching `gap-1`. */
const TAB_GAP = 4;

/** A Day other than today is reached through the Calendar. */
function currentTab(path: string): Tab {
  if (path.startsWith("/day/")) {
    return path === `/day/${calma.days.today()}` ? "today" : "calendar";
  }
  if (path.startsWith("/calendar") || path === "/backup") return "calendar";
  return TABS.find(({ href }) => href === path)?.tab ?? "today";
}

export function BottomNav() {
  const { t, i18n } = useTranslation();
  const [path] = useLocation();
  const current = currentTab(path);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const [labelWidths, setLabelWidths] = useState<number[]>([]);

  // Widths are computed, not measured from the moving layout, so the
  // highlight and the tabs travel together to the same place.
  useLayoutEffect(() => {
    const measure = () =>
      setLabelWidths(labels.current.map((label) => label?.offsetWidth ?? 0));
    measure();
    void document.fonts.ready.then(measure);
  }, [i18n.language]);

  const widths = TABS.map(({ tab }, i) =>
    tab === current ? ICON_TAB + LABEL_GAP + (labelWidths[i] ?? 0) : ICON_TAB,
  );
  const index = TABS.findIndex(({ tab }) => tab === current);
  const left = widths
    .slice(0, index)
    .reduce((sum, width) => sum + width + TAB_GAP, 0);

  return (
    <nav className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] flex justify-center [view-transition-name:nav]">
      <ul className="relative flex gap-1 rounded-full border border-line/70 bg-card/75 p-1.5 shadow-lg backdrop-blur-xl">
        <li
          aria-hidden="true"
          className="absolute top-1.5 h-12 rounded-full bg-line/70 transition-all duration-300 ease-out motion-reduce:transition-none"
          style={{ left: `calc(0.375rem + ${left}px)`, width: widths[index] }}
        />
        {TABS.map(({ tab, href, Icon }, i) => {
          const isCurrent = tab === current;
          return (
            <li
              key={tab}
              className="relative transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: widths[i] }}
            >
              <Link
                href={href}
                aria-label={t(`nav.${tab}`)}
                aria-current={isCurrent ? "page" : undefined}
                className={clsx(
                  "group flex h-12 items-center overflow-hidden rounded-full px-3.5 text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50",
                  isCurrent ? "text-ink" : "text-muted",
                )}
              >
                <Icon
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 transition-transform duration-300 ease-calm group-hover:scale-110 group-active:scale-90 motion-reduce:transition-none"
                  strokeWidth={1.5}
                />
                <span
                  ref={(el) => {
                    labels.current[i] = el;
                  }}
                  aria-hidden="true"
                  className={clsx(
                    "shrink-0 whitespace-nowrap transition-[opacity,filter] duration-300",
                    isCurrent ? "opacity-100 blur-0" : "opacity-0 blur-sm",
                  )}
                  style={{ marginLeft: LABEL_GAP }}
                >
                  {t(`nav.${tab}`)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
