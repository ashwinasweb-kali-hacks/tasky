# Persistent state — read this first

This repo is the run book for a Hack Club PHANTOM build. A new chat has no
memory. The state lives in files, not in the conversation.

## Read in this order, every new session

1. `TRACKER.md` — budget, hours, what is submitted and what is approved.
2. `DEVLOG.md` — the last session's notes, and the next tasks already written there.
3. `hackatime.config.json` — the numbers the scripts use.

Then state, in one short paragraph: the project, the hours so far, and the
2–4 tasks for today, each 20–45 min.

## Work loop

- One small logical change per commit. Run the build and the tests after each
  commit. Never end a session with a red repo.
- Every session must leave a running, committed increment.
- At the end: update `TRACKER.md` (manual table), add a `DEVLOG.md` entry in the
  user's own voice, and write the next session's tasks into it.
- In each DEVLOG entry, mark which parts the agent wrote and which parts the
  user hand-wrote. Reviewers care about that line more than about keystrokes.
- Agent file writes produce no heartbeats. Only a human typing in a tracked
  editor window moves the clock. The agent hands over tasks; the user types them.
- Run `bun run hours` (or `node scripts/hackatime.mjs`) to refresh the AUTO block
  with real Hackatime time. Tracked hours are not approved hours.

## Hard numbers

- 10 fragments per **approved** tracked hour. No approval, no fragments.
- Target: 3020 fragments = 302 approved hours, laptop only.
  Adding the invite costs 500 more fragments (352 hours). The budget is
  `unconfirmed` until the user picks. Do not change these numbers without asking.

## Do not do

- No fake commits to farm heartbeats. No whole-repo copy-paste.
- Do not add a dependency that needs a paid key or account.
- Do not kill a project, spend fragments, or change scope by more than about
  30% without asking.
- Flag any project where AI wrote more than 80% of the architecture.

## Hackatime

- Time is tracked by the editor plugin through `~/.wakatime.cfg`, which points
  at `https://hackatime.hackclub.com/api/hackatime/v1`.
- The API key is in that file. Never print it, never commit it.
  Override it with `HACKATIME_API_KEY` if needed.
- `.wakatime-project` in this folder sets the project name that Hackatime records.
- Read-only endpoints used here: `/users/current/summaries`,
  `/users/current/statusbar/today` (WakaTime compatible, Bearer key).
- Check that time is landing: `bun run hours`, or open
  <https://hackatime.hackclub.com/my/projects>.
