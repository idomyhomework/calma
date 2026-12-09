import type { MoodValue } from "../core/calma";

// Whole class names: Tailwind only keeps classes it finds written out in the source.

export const MOOD_DOT: Record<MoodValue, string> = {
  1: "bg-mood-1",
  2: "bg-mood-2",
  3: "bg-mood-3",
  4: "bg-mood-4",
  5: "bg-mood-5",
};

export const MOOD_CELL: Record<MoodValue, string> = {
  1: "bg-mood-1/50",
  2: "bg-mood-2/50",
  3: "bg-mood-3/50",
  4: "bg-mood-4/50",
  5: "bg-mood-5/50",
};
