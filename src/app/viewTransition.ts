import { flushSync } from "react-dom";
import type { AroundNavHandler } from "wouter";

/** Crossfades every in-app navigation; plain navigation where unsupported or motion is reduced. */
export const aroundNav: AroundNavHandler = (navigate, to, options) => {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (!document.startViewTransition || reduceMotion) {
    navigate(to, options);
    return;
  }
  document.startViewTransition(() => {
    flushSync(() => navigate(to, options));
  });
};
