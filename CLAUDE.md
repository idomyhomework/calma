# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

Tradeoff: These guidelines bias toward caution over speed. For trivial tasks, use judgment.

1. Think Before Coding

Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

2. Simplicity First

Minimum code that solves the problem. Nothing speculative.

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

3. Surgical Changes

Touch only what you must. Clean up only your own mess.

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

4. Goal-Driven Execution

Define success criteria. Loop until verified.

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]

4. Project Idea

Calma: a free, open-source (AGPL-3.0) companion for people in therapy. A calendar of Days with Tasks, Thoughts and a Mood Check-in; Sessions with Prep, Takeaways, Insights and Homework; Goals broken into Steps. All data stays on the device (ADR 0001). Installable PWA first (ADR 0002); RU, EN, ES from day one. No habits or recurring Tasks, no tracking of hard Thoughts as numbers, nothing that makes a bad day feel like failure.

## Read before working

- `GLOSSARY.md`: the project's language. Use its terms in code, commits and conversation; when a term is fuzzy or missing, resolve it with the user and add it there.
- `docs/PLAN.md`: stages in order, each with a "done when" criterion. Work belongs to the current stage; things outside it go to the plan's «Идеи на потом» section.
- `docs/adr/`: decisions that look surprising without context. Check them before changing architecture; a reversal gets a new ADR.

## Stack

- One Vite app (no monorepo): React + TS + Tailwind v3, Dexie (IndexedDB), Zustand, i18next, `vite-plugin-pwa`.
- No backend, no accounts, no analytics, no crash reporting that leaves the device (ADR 0001). Hosting is static files only (Cloudflare Pages). `vercel.json` exists only for a demo deploy on Vercel, not for production hosting.
- Use pnpm for every package operation.

## Code style

- TypeScript strict, typed explicitly where inference is unclear; `unknown` plus narrowing in place of `any`.
- Functional components and hooks; local UI state in `useState`/`useReducer`, shared app state in Zustand.
- Tailwind with tokens in the Tailwind config; extend it for new colors, fonts or spacing; conditional classes via `clsx`/`tailwind-merge`. Mobile-first, light and dark themes.
- Visual mood from `DESIGN.md` (warm paper, calm palette, serif for written text) but never its brand fonts or assets: use free fonts with Cyrillic and Spanish support (e.g. Source Serif 4 + Inter).
- Naming: `camelCase` values, `PascalCase` components and types.
- Every user-facing string goes through i18next, in all three languages.
- Copy is gentle: no red "overdue", no streaks, no guilt.

## Agent skills

### Issue tracker

Issues and specs are local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five roles, recorded as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
