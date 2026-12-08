# 01: Skeleton: first Task on Today

**What to build:** A person opens Calma (installable, works offline) and lands on Today, where they can add a Task and mark it done; it is still there after a reload. This slice lays every layer end to end: the Vite + React + TS PWA, the Calma core interface on Dexie with an injected clock, i18next with RU/EN/ES, light and dark themes following the system, the calm visual tokens and free fonts, and the bottom navigation (Today · Calendar · Goals · Sessions, the last three as placeholders). Both test seams become real here and set the pattern for every later ticket.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] The app installs to the home screen and loads offline after the first visit
- [x] On Today a person can add a Task and mark it done; both survive a reload
- [x] The UI talks only to the Calma core interface, never to the database directly
- [x] Core tests run against real Dexie over fake-indexeddb with an injected clock
- [x] One Playwright test adds a Task on Today and sees it after reload
- [x] Every UI string exists in RU, EN and ES; a check fails on any missing key
- [x] Light and dark themes follow the system setting
- [x] Fonts are free (serif for written text, sans for UI) with Cyrillic and Spanish coverage; no DESIGN.md brand fonts or assets
- [x] No network calls besides loading the app itself

## Comments

**2026-12-08 — implemented test-first, the user writing the code step by step.**

How each criterion was verified:
- Install + offline, no network calls, themes, fonts: checked by hand on `pnpm build && pnpm preview` (DevTools Manifest, Service workers, Network Offline, Rendering `prefers-color-scheme`).
- Core: `src/core/calma.test.ts` (5 tests: add, mark done, order kept, today in Moscow and Mexico City).
- Translations: `src/i18n/locales.test.ts`, proven by removing a key from `es.json`.
- E2E: `e2e/today.spec.ts` (add + mark done, reload), proven by disabling `tasks.add` in the UI.
- Only `src/app/calma.ts` creates the core; `CalmaDb` is not exported.

Decisions made along the way:
- Tasks carry an `order` field with a `[date+order]` index, so a Day keeps insertion order (UUIDs alone sort randomly). Ticket 02 reorder builds on it.
- The Dexie schema stays at `version(1)` because nothing was released yet; from the first release on, every schema change is a new version with a migration.
- No core test for "survives a reload": it would only test Dexie; the E2E reload covers it.
- Today marks a Task done optimistically and re-reads the Day in `finally`, so the checkbox never flickers and never shows what is not stored.
- Tabs switch through `useState`, no router yet; Zustand is not installed yet. Both arrive when a ticket needs them.
- RU UI calls a Task «дело».
- The logo in `public/logo.svg` is a placeholder; icons regenerate with `pnpm pwa-assets-generator --preset minimal-2023 public/logo.svg`.
