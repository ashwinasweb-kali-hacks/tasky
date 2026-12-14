# DEVLOG

My notes. One entry per session: what I tried, what broke, what is next.

---

## Session 001 — 2026-12-14

**Project:** Tasky (this repo). **Hours:** see TRACKER.

**What I did**

- Checked that Hackatime is live for me. The API answered: 371 s tracked today.
  The editor plugin already writes to `~/.wakatime.cfg`, so nothing to install.
- Found the project name Hackatime recorded today was `arcade-game`, not this
  repo. Added `.wakatime-project` with `Tasky` so new heartbeats carry the right
  name.
- Wrote `scripts/hackatime.mjs`. It reads my key from `~/.wakatime.cfg`, calls the
  summaries endpoint in 30-day chunks, and rewrites the AUTO block in
  `TRACKER.md`. Added `bun run hours`.
- Wrote `hackatime.config.json` with the hard numbers (10 fragments per approved
  hour, 3020 target, 15 h/week).
- Picked the budget: laptop only, 3020 fragments, 302 hours. No invite.
- Wrote `AGENTS.md`, so a new chat reads TRACKER and this log before it touches
  code.

**What broke / what I don't know**

- The repo has no git yet, so there is no commit history. Fix next: `git init`
  and a first commit before any more code.
- Old heartbeats sit under other project names (`jarvis`, `arcade-game`). I did
  not merge them. If they belong to real work, I list them when I submit.

**Next session (start here, no thinking needed)**

1. Make the first commit: the docs, the Hackatime script and `.wakatime-project`.
   Ask Bo before committing (20 min).
2. Tasky: add a test setup and 3 real unit tests for the repeat-task reducer in
   `src/app/store.ts` (40 min).
3. Tasky: fix any failure the tests find (30 min).
4. Update TRACKER and this log, write the next 3 tasks (15 min).

---

## Session 002 — 2026-12-14 (same day, tests)

**Project:** Tasky. **Still open:** the budget is confirmed as laptop only.

**What I tried**

A friend sent me a ready-made test file for a reducer with `items`, `text` and
`ADD_TODO`. My store is not that: it is `src/app/store.ts` with `tasks`,
`title` and actions like `add`, `toggle`, `update`. So the file would not even
import. I kept the list of things it checks and wrote them again against my
real action names in `src/app/store.test.ts`. 17 tests.

**What failed on first run: 5 tests, all real bugs**

- `newTask('  padded  ')` kept the spaces. Titles were never trimmed.
- The reducer accepted a task with a blank title, so an empty row could appear.
- `update` could set a title to `'   '` and wipe a name.
- An action the reducer did not know fell off the end of the switch and returned
  `undefined` instead of the state. A stored or imported payload could crash the
  app this way.

**Fix**

`newTask` trims and caps the title at 200 chars. `add` drops a blank task.
`update` trims a title patch and ignores an empty one. The switch has a
`default: return state`. Small edits, 4 places in one file.

**Result**

`bun test src` → 17 pass, 0 fail. `bun run typecheck` → clean. Added
`@types/bun` so tsc reads `bun:test`, and a `test` script.

**Decisions I made in the reducer (so a later session does not guess)**

- `update` with a blank or space-only title **keeps the previous title**. It does
  not clear it and does not throw.
- `newTask` **truncates silently at 200 characters** after trimming. It does not
  throw. `add` still refuses a task whose title is empty after the trim.
- An action the reducer does not know returns the same state object. `default`
  sits after `replace`, the last real case, so no case is swallowed.

**Next session (start here)**

1. UI check first, before any more code. Start the dev server and try three
   things: a padded title, a blank title, and an edit to spaces. Confirm each
   behaves as above (10 min).
2. In the same sitting, check that new heartbeats land under `Tasky`: run
   `bun run hours` (5 min).
3. Add `src/lib/quickAdd.test.ts`: `#tag`, `!high` and the `!!!` shortcut
   (40 min).
4. Fix what those tests find (30 min).
5. Update TRACKER and this log (15 min).

---

## Session 003 — 2026-12-14 (UI check and the tracker question)

**Found the tracker.** It is Antigravity IDE. The Hackatime extension is already
installed there (`~/.antigravity-ide/extensions/hackatime.hackatime-time-tracker-30.2.2007`),
and the WakaTime CLI answers `--today` with 6m. So the key and the endpoint are
fine. The last heartbeat was sent at 20:58 local (15:28 UTC). Nothing since.
That means the window I am typing in is not the one with the plugin. Edits from
a chat window make no heartbeats.

**Moved the title cap into `add`.** A caller could build a task without
`newTask` and push a 5,000-character title past the limit. Now the reducer trims
and caps, so the rule lives where the state changes. `newTask` still trims for
the UI's benefit. The cap counts characters, not UTF-16 units, so an emoji is
never cut in half. Two new tests cover both (19 total).

**Pace:** `hoursPerWeek` is 35, target date stays 2027-02-12. The script wants
35.1 h/week anyway, so 32 was already behind the date.

**UI check, done.** In the running app I added `"   padded title   "` and it
stored as `"padded title"`. I added `"   "` and no task appeared. I edited a
title to five spaces and it kept `"padded title"`. All three behave as the
reducer tests say. The test task was deleted afterwards.

**Next session (start here)**

1. Open this folder in Antigravity IDE and type in `src/app/store.ts` for two
   minutes, then run `bun run hours` (10 min).
2. Confirm the new time lands under `Tasky`, not `arcade-game` (5 min).
3. `src/lib/quickAdd.test.ts`: `#tag`, `!high`, `!!!` (40 min).
4. Fix what those tests find (30 min).
5. Update TRACKER and this log (15 min).
