# The next 75.6 hours — a plain plan

This is my work plan for the next 75.6 tracked hours on Hack Club projects.
Every hour below is real typing time in an editor, tracked by Hackatime. No
scripted beats, no fake commits, no copy-paste walls. The AI agent helps me
plan and writes drafts; I type, test, and decide. That stays true in every
submission note.

75.6 h at 10 fragments per approved hour is 756 fragments, after review.

## How the time breaks down

| Block | Hours | What it is |
| --- | --- | --- |
| Tasky polish and tests | 22.0 | Features, edge-case tests, accessibility pass, demo video |
| Tasky docs and journal | 6.0 | README, DEVLOG, demo script, submission notes |
| FreeLLMAPI cleanup | 18.0 | README, setup guide, tests, screenshots, small fixes |
| Jarvis repo tidy-up | 12.0 | README, setup steps, issues list, screenshots |
| CLIPER X OS repo tidy-up | 7.0 | README, run steps, screenshots |
| Review and buffer | 10.6 | Reviewer feedback, fixes, re-recordings, spillover |
| **Total** | **75.6** | |

## Week 1 — 30.0 h (Dec 17–22, one rest day)

Goal: Tasky feels finished, and FreeLLMAPI is readable by a stranger.

- **Session 1 (1.5 h):** open `src/app/store.test.ts`, hand-type the two
  pending tests: title 200/201 boundary, export→import round trip. Run them.
- **Session 2 (2.0 h):** type a test for `remove`/`removeMany` returning the
  same state, and one for `normalizeState` on bad import data.
- **Session 3 (3.0 h):** fix anything the new tests find. Small commits.
- **Session 4 (2.0 h):** keyboard pass in the browser: Tab order, Escape,
  focus return. Write down each bug as a task.
- **Session 5 (2.5 h):** fix the top three bugs from the keyboard pass.
- **Session 6 (2.0 h):** record the demo video per `docs/DEMO.md`. Save as
  `docs/demo.mp4`. Link it in the README. (45 min per take, three takes.)
- **Session 7 (3.0 h):** FreeLLMAPI README: what it does, how to run it with
  env vars from `.env.example`, one screenshot. No secrets.
- **Session 8 (3.0 h):** FreeLLMAPI: add tests for the request router and the
  config loader. Type them by hand.
- **Session 9 (3.0 h):** FreeLLMAPI: fix what the tests show, small commits.
- **Session 10 (4.0 h):** Tasky docs: update DEVLOG with what I typed and what
  the agent wrote. Refresh JOURNAL and SUBMISSION hours note.
- **Session 11 (4.0 h):** Tasky: accessibility labels, focus rings, contrast
  check on the four scenes. Fixes typed by hand.

## Week 2 — 30.0 h (Dec 23–29, one rest day)

Goal: Jarvis and CLIPER X OS get the same treatment as Tasky.

- **Session 12 (4.0 h):** Jarvis README: what it is, the smart-glasses parts
  list, how to run the assistant locally. Screenshots.
- **Session 13 (4.0 h):** Jarvis: open issues for known bugs, fix the two
  smallest cleanly, commit each fix.
- **Session 14 (4.0 h):** CLIPER X OS README: what it does, how to run it,
  screenshots of the shell.
- **Session 15 (3.0 h):** CLIPER X OS: small fixes after the README run-through.
- **Session 16 (3.0 h):** Tasky: finish polish items left from week 1.
- **Session 17 (4.0 h):** FreeLLMAPI: docs pass, fill `.env.example`, verify
  setup on a clean shell.
- **Session 18 (4.0 h):** Tasky: run `bun run build`, `tsc`, tests. Fix red.
- **Session 19 (4.0 h):** PHANTOM submission prep: update TRACKER, SUBMISSION,
  JOURNAL with correct hours from `bun run hours`.

## Week 3 — 15.6 h (Dec 30–Jan 3)

Goal: review, fixes, and buffer.

- **Session 20 (5.0 h):** reviewer feedback fixes. Whatever they ask for.
- **Session 21 (4.0 h):** re-record demo if the app changed; retake
  screenshots.
- **Session 22 (4.0 h):** read every repo as a stranger would: broken links,
  stale setup steps, missing license files. Fix them.
- **Session 23 (2.6 h):** spillover buffer and the next issue list.

## Rules I keep

- Only real work in the tracked editor counts. The agent writes files, I type
  my edits; both are listed in DEVLOG.
- No fake commits, no timers, no scripts that send heartbeats.
- Hours are not fragments until a reviewer approves them.
- If a session ends early, the leftover time moves to the buffer. Nothing is
  padded.
