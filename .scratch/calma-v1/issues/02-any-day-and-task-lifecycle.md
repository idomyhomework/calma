# 02: Any Day, the month calendar and the Task lifecycle

**What to build:** A person can step to any Day (past or future) and manage its Tasks fully: add, edit, reorder, delete, mark done, let go, reopen. Unfinished Tasks stay on their own Day; past Days offer a one-tap "move to today". Nothing is ever shown in red, as overdue, or as a streak. The Calendar tab shows a plain month grid (no markers yet; mood colors come in 03) from which any Day opens. Every screen has its own URL.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] A person can navigate to any Day and back to Today
- [x] Past Days are fully editable
- [x] A Task can be edited, reordered, deleted, marked done, let go and reopened
- [x] Unfinished Tasks never move by themselves
- [x] "Move to today" moves one unfinished Task from a past Day to today
- [x] Let go is presented as a neutral choice; no red, overdue labels or streaks anywhere
- [x] The Calendar tab shows a month grid; ‹ › step between months; today is highlighted; tapping a Day opens it
- [x] The week starts on the device locale's usual day (the setting to change it comes in 03)
- [x] Every screen has a URL (`/`, `/calendar`, `/day/YYYY-MM-DD`); the back button and a reload work, offline too
- [ ] Tasks reorder by drag and drop, by touch and by keyboard (keyboard verified in E2E; touch still to check on a real phone)
- [x] Deleting a Task shows a quiet "Undo" for a few seconds
- [x] Core tests cover the full Task lifecycle and move to today
- [x] Date helpers (stepping Days, the month grid, locale week start) have unit tests

## Comments

**2026-12-09 — steps 1–2 written by the user test-first; steps 3–8 implemented by Claude at the user's request.**

How each criterion was verified:
- Core lifecycle and move to today: `src/core/calma.test.ts` (edit, let go, reopen, delete + restore, reorder, past Tasks stay, move to today and its four refusals).
- Date helpers: `src/core/dates.test.ts` (`addDays`, `monthOf`, `addMonths`, `monthGrid`, `localeWeekStart`, `isDateKey`, `isMonthKey`); a mutation in `monthGrid` turned 4 tests red.
- E2E (`pnpm test:e2e`, 8 tests, stable over 5–10 repeats): `routing.spec.ts` (Day URL, reload, back button, invalid URL), `calendar.spec.ts` (open a Day from the grid, back returns to that month, Monday start in ru-RU), `reorder.spec.ts` (keyboard reorder survives reload), `lifecycle.spec.ts` (edit, let go, reopen, delete + undo on a past Day; a past Task stays until moved to today).
- Checked by hand via screenshots: light and dark Day screen, month grid in ru-RU (Monday start) and en-US (Sunday start, Chrome's `getWeekInfo` path), undo bar. Deep links `/day/…` and `/calendar/…` load offline through the service worker.
- Still open: touch drag on a real phone.

Decisions made along the way:
- Router is `wouter`; routes `/`, `/day/:date`, `/calendar`, `/calendar/:month`, `/goals`, `/sessions`. Invalid dates or months redirect. A Day other than today highlights the Calendar tab.
- Month arrows use `replace`, so Back from a Day returns to the month it was opened from without stepping through every month viewed.
- The grid has no markers yet; today is highlighted; past Days look like any other Day.
- Week start comes from `navigator.language` (full locale), not the UI language; the setting arrives in 03.
- Let go is a status (`letGo`), shown muted with a small "let go" label, no strike-through; reopen works from done and let go. Unchecking a done Task reopens it.
- "Move to today" is a visible one-tap chip on open Tasks of past Days; let go, reopen and delete live behind "…".
- Delete removes the Task at once; the core returns it and `restore` puts it back with the same id and order (Undo, 5 s).
- Reorder uses `@dnd-kit` with a ⋮⋮ handle (pointer + keyboard); screen-reader announcements are translated.
- i18n group `today` was renamed to `day`; new groups `task`, `calendar`, `reorder`, `undo`.
- `e2e/reorder.spec.ts` waits 150 ms after picking up a Task: dnd-kit attaches its arrow-key listener in a `setTimeout`, which a loaded test runner can outrun.

