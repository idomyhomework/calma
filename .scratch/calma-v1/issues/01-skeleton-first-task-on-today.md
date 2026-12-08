# 01: Skeleton: first Task on Today

**What to build:** A person opens Calma (installable, works offline) and lands on Today, where they can add a Task and mark it done; it is still there after a reload. This slice lays every layer end to end: the Vite + React + TS PWA, the Calma core interface on Dexie with an injected clock, i18next with RU/EN/ES, light and dark themes following the system, the calm visual tokens and free fonts, and the bottom navigation (Today · Calendar · Goals · Sessions, the last three as placeholders). Both test seams become real here and set the pattern for every later ticket.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The app installs to the home screen and loads offline after the first visit
- [ ] On Today a person can add a Task and mark it done; both survive a reload
- [ ] The UI talks only to the Calma core interface, never to the database directly
- [ ] Core tests run against real Dexie over fake-indexeddb with an injected clock
- [ ] One Playwright test adds a Task on Today and sees it after reload
- [ ] Every UI string exists in RU, EN and ES; a check fails on any missing key
- [ ] Light and dark themes follow the system setting
- [ ] Fonts are free (serif for written text, sans for UI) with Cyrillic and Spanish coverage; no DESIGN.md brand fonts or assets
- [ ] No network calls besides loading the app itself
