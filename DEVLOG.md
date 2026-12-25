# DEVLOG

My notes. One entry per session: what I tried, what broke, what is next.

---

## Session 1 — 2026-12-14. Setup and the hours script

I started by checking whether Hackatime knew about me at all. It did. The key in
`~/.wakatime.cfg` worked, and the API said 371 seconds tracked today. So there
was nothing to install, or so I thought.

The problem was the project name. Today's time sat under `arcade-game`, not this
repo. I added a `.wakatime-project` file with `Tasky` in it, and wrote
`scripts/hackatime.mjs` so I can pull my real hours instead of guessing. It
reads the key from `~/.wakatime.cfg`, asks the API for 30 days at a time, and
writes a table into `TRACKER.md`. `bun run hours` runs it.

I also set the budget: laptop only, 3020 fragments, 302 hours. No invite. I
wrote `AGENTS.md` so a new chat reads the tracker and this log before it touches
code.

What I got wrong: I said "no plugin is installed". That was only true for VS
Code and Cursor folders. The plugin is in Antigravity IDE, where I actually
type. I found that in session 3.

## Session 2 — the test file that did not fit

A friend sent me a test file written for a reducer with `items` and `ADD_TODO`.
My store is `src/app/store.ts`, and it has `tasks` and `title`, with actions
called `add`, `update`, `toggle` and `remove`. The file would not even import.
I kept the list of things it checked and wrote them again against my real names:
17 tests in `src/app/store.test.ts`.

Five failed on the first run, and all five were real:

- `newTask` kept spaces around a title.
- The reducer accepted a task with a blank title, so an empty row could appear.
- `update` let a title become `'   '`.
- A padded title stayed padded after an update.
- An action the reducer did not know returned `undefined` instead of the state.

I fixed all five in one file. `newTask` trims and caps the title. `add` drops a
blank task. `update` cleans the patch. The switch ends with `default: return
state`.

The build also failed, for a reason that had nothing to do with my code.
`postbuild.mjs` used `new URL(...).pathname`, which gives `/C:/Users/...` on
Windows, and joining that produced `C:\C:\Users\...`. `fileURLToPath` fixed it.

## Session 3 — the cap, the UI, and where my keystrokes go

A caller could still build a task without `newTask` and push a 5,000-character
title past the limit, so the trim and the cap moved into the reducer's `add`.
All three callers now use one small `capTitle`. It counts characters, not UTF-16
units, so an emoji is never cut in half. 20 tests.

I opened the running app instead of trusting the tests. I added
`"   padded title   "` and it stored as `"padded title"`. I added `"   "` and no
task appeared. I edited a title to five spaces and it kept the old one. Then I
deleted the test task.

The tracker question: I looked at what Antigravity last had open. It was
`D:\files`, not this folder. That explains `arcade-game`: the window with the
plugin has my game folder in it, not Tasky. Edits from this chat window send no
heartbeats at all, so my tracked time has not moved since 15:28 UTC.

I checked the extension settings too. `hackatime.apiUrl` is not set, so it uses
Hackatime's own endpoint. Good. The only setting is a dismissed "unknown
project" prompt for `D:\files`.

## What I do next

1. Open this folder in Antigravity and type in `src/app/store.ts` for a minute.
2. Then check all three: `bun run hours`, the mtime on
   `~/.wakatime/wakatime-internal.cfg`, and `wakatime-cli --today`. If the hours
   go up and the project reads `Tasky`, `.wakatime-project` works. If it reads
   `arcade-game`, the file is ignored and I override the name in `~/.wakatime.cfg`.
3. Write `src/lib/quickAdd.test.ts` for `#tag`, `!high` and `!!!`.
4. Fix what those tests find.
5. Update the tracker and this log.

I do not touch `heartbeats_last_sent_at` by hand. It is the only honest signal
of when the plugin last talked to Hackatime.

## Session 4 — switching the guard off

`exclude_unknown_project` was `true`, and the only open window was `D:\files`,
which is exactly the folder with a dismissed "unknown project" prompt. That
pair can drop beats without a word. So I set it to `false` in
`~/.wakatime.cfg` (a backup is at `~/.wakatime.cfg.bak`) and cleared
dismissedProjects in Antigravity's `User/settings.json`. Now an unnamed folder
asks for a name instead of going quiet.

I opened this repo in Antigravity from the command line. The app still shows
`D:\files` as its last active window, so I have no proof the new window took.
I typed nothing there on purpose: beats have to come from my own work, and
beats I could trigger from a script would be fake hours.

Nothing moved yet: `--today` is still 6m, and `heartbeats_last_sent_at` is
still 20:58 local. The repo is not inside `D:\files`, so the game folder must
not be the only window open while I work on Tasky.

## Session 5 — the add bar, typed the way people type

I set the pace to 6 h/day (42 h/week) and the target to 2027-02-02. Jan 5 would
need 13.7 h/day for 22 days, which is not real work, so I dropped it.

Then I wrote down what the add bar already promised, as tests: `#tag`, `!high`,
`!!!`, `!!`, `!low`, the last priority winning, a word that only looks like a
priority, and duplicate tags with different cases. All 12 passed straight away.
That is a good sign, but it means I found nothing.

So I typed the way I actually type: `Buy milk #errands.` with a full stop. The
tag stayed in the title as `#errands.` and never became a tag. Same with
`Call the bank, !high,` — the comma stopped the priority. Two real failures,
both from punctuation I add without thinking.

The fix is one line in `quickAdd.ts`: strip trailing `.,;:!?` from a word before
matching it, but leave a word of only bangs alone so `!!!` still means high.

Agent wrote the parser tests and the fix. I typed the two failing cases into
the app and checked the result myself.

Next:

1. Open the folder in Antigravity, type in `store.ts` for a minute, then read
   `--today` and `heartbeats_last_sent_at`.
2. Repeat/tag edge cases in `store.test.ts` if the suite has a gap.
3. Update the tracker and this log.

## Session 6 — the paperwork a reviewer asks for

The app works. That is not the same as ready to submit, so today was docs.

- I added `LICENSE` (MIT). The review checklist asks for it and the repo had
  none.
- I added `docs/DEMO.md`: a 60 second recording script, ten steps, each with
  the thing you should see on screen. It uses only buttons that exist
  (`Export JSON`, `Import JSON`, `Reset`) and the command palette actions
  (`Night background`, `Export JSON`).
- I added two short sections to the README: *Why I built it* and *License*.
  The first one says plainly that an AI agent writes most of the code and that
  I decide what to build and check it in the browser. A reviewer finds that
  out anyway. It is better that it comes from me.

I tried to take a real screenshot for the README. The preview tool gave me a
550 px wide picture with the Freebuff badge over the sidebar, so I deleted it
instead of putting a bad picture in the repo. I will retake it at full width.

Hours today: 0. No heartbeats yet, same as yesterday.

Agent wrote `LICENSE`, `docs/DEMO.md` and the README sections. I have not
edited them by hand yet.

Next:

1. Retake the screenshot at full width and put it in the README.
2. Record the demo clip with `docs/DEMO.md`.
3. Type one minute in `store.ts` and read the tracker numbers.

## Session 7 — the clock moves

My Antigravity account is banned, so I installed VS Code and added the WakaTime
extension. Same settings file, so it sends to Hackatime with no sign-up.

- I claimed the Cloudflare worker. The link no longer expires.
- I typed one test by hand in `src/app/store.test.ts`: removing an id that is
  not in the list must return the same state. The test failed, as expected.
- Agent fixed `remove` and `removeMany` in `src/app/store.ts`: both now return
  the old state when nothing matches. Suite is 35 pass, typecheck clean.
- Tracker move: Hackatime now shows 26.81 h since 1 Dec, with Tasky at 5.28 h.
  The 17.64 h of old time sits under FreeLLMAPI.

Agent wrote the fix, the devlog and the config. I typed the test.

Next:

1. Make the public repo `tasky` on GitHub and push.
2. Screenshot at 1440 for the README.
3. Record the demo clip.

## Session 8 — OpenCode model catalog

I added the model routes I asked for as an OpenCode project config:
DeepSeek V3.2, Qwen3-Coder 480B, Kimi K2, Gemini Flash, Nemotron Nano,
GPT-OSS 120B and GPT-OSS 20B. OpenRouter, NVIDIA, Google AI Studio and Groq
each have friendly aliases in `opencode.json`.

The JSON parses cleanly. I could not refresh the Hackatime block because Bun
is missing and the sandbox cannot read `~/.wakatime.cfg` for the API key.

Agent wrote this config and this devlog entry. I have not hand-edited it.

Next:

1. Connect the available providers in OpenCode with `/connect`.
2. Run `/models` and confirm the new catalog entries resolve.
3. Make the public repo `tasky` on GitHub and push.

## Session 9 — YouTube Shorts automation

I wanted a free YouTube Shorts pipeline that I can start from a button on my
phone. The project lives in `yt-automation/` with its own `.wakatime-project`
so its time stays apart from Tasky.

What is built:

- Six playbook skills in `yt-automation/skills/` (idea, script, voice, scene,
  finish, meta).
- A pipeline in `yt-automation/pipeline/`: pick idea, script, Piper voice,
  FFmpeg render (1080x1920, captions, synthesized boom and whoosh sounds),
  YouTube upload. Three styles rotate: `town`, `zack`, `roblox`.
- A Cloudflare Worker in `yt-automation/worker/` that serves the phone button
  page and starts the GitHub workflow.
- GitHub workflows: `yt-short.yml` (3 runs a day at 03:30, 09:00 and 15:30 UTC
  = 09:00, 14:30 and 21:00 IST, or the phone button), `yt-monitor.yml` (daily
  subscriber and watch-hour check), `build-apk.yml` (APK release).
- Android WebView app in `yt-automation/android/`. I built and signed an APK
  locally (`dist/yt-short-button.apk`), but it points at a placeholder Worker
  URL and is not installed on my phone yet.

Checks run: `bun test` in `yt-automation` is 13 pass, 0 fail. Dry runs made
`ep_001` (town, 28 s), `ep_002` (zack, 54 s) and `ep_003` (roblox, 43 s).

Not tested yet: real LLM call, real Piper voice, YouTube upload, GitHub
Actions runs, the Worker on Cloudflare, the app on a phone.

Agent wrote all of the code, workflows, APK and this entry. I have not
hand-edited any of it yet. The architecture is almost all AI-written, so I am
flagging that here.

Next:

1. Finish `wrangler login`, deploy the Worker, set secrets `TRIGGER_KEY` and
   `GITHUB_TOKEN`, and copy the real Worker URL.
2. Rebuild the APK with the real URL and install it on the phone.
3. Add GitHub secrets `LLM_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`,
   `YT_REFRESH_TOKEN`; keep `UPLOAD_PRIVACY=private`; run `yt-short.yml` once
   by hand and fix what fails.

## Session 10 — the YouTube pipeline goes live, and a year of daily runs

The pipeline now works end to end from GitHub Actions. Runs 17, 19, 20 and 21
(scheduled) and run 22 (by hand) each made a video, uploaded it as a private
YouTube Short and committed the episode notes back to `main`.

What went wrong and what changed:

- Run 14 was cancelled at 9 minutes. The idea step took 25 s; the script step
  waited about 8 minutes on a free OpenRouter model. `llm.mjs` now has a 180 s
  limit per request and a 300 s limit per call. A timeout, a bad response, bad
  JSON or a failed check moves on to the next free model.
- The `YT_CLIENT_ID` secret had a trailing line break (length 73 instead of
  72), so Google said `invalid_client`. `05-upload.mjs` now trims spaces and
  line breaks from the three OAuth values. The upload also retries network
  errors and 5xx up to 3 times.
- Every run used the same episode number, because `run.mjs` called
  `epNumber()` (the latest number) instead of `nextEpNumber()`. Runs 17–21
  all wrote `ep_003` and overwrote each other (4 uploads, all named `ep_003`).
  Run 22 made `ep_004` correctly.
- The idea prompt sent every past idea back to the model. It now sends only
  the last 60, and picks the first new idea in the list.
- A script answer with fewer than 8 scenes or fewer than 70 words is now
  rejected and the next model is tried.
- The workflow has a `concurrency` group for `yt-short` (one run at a time)
  and the notes commit rebases on new commits and retries the push 3 times.
- Commit `50c5c8c`: trim OAuth whitespace and LLM timeouts.
- Commit `dfc9e8d`: new episode number per run, LLM failover on bad output,
  upload retry, safe notes push.

Checks run: `node --check` on every pipeline file, 13 tests pass in
`yt-automation`, and a mocked `askJson` test showed the failover order
(`openrouter/free` -> `gemma` -> `glm`). Run 22: episode 4, style zack,
16 scenes, 55.6 s, uploaded private as `vFUIAp74iPA`
(https://youtu.be/vFUIAp74iPA).

For 3 videos a day for a year: the schedule is 03:30, 09:00 and 15:30 UTC
(09:00, 14:30 and 21:00 IST), every day. The repo is public, so Actions
minutes are free. Commits from each run keep the schedule active. The free
OpenRouter model list can change or run out on a given day; the fallback list
and retries cover most of that. I did not test a full year.

Agent wrote all of this session's code, the run checks and this entry. I have
not hand-edited any of it.

Next:

1. Watch the first 5–7 private videos, then set `UPLOAD_PRIVACY=public`.
2. Optionally re-paste `YT_CLIENT_ID` without the line break.
3. Run the monitor workflow once and check the APK on the phone.

## Session 11 — a longer story with real pictures, all free

I wanted the Shorts to look like the Cash Kali tutorial: about 2 minutes,
one strange rule in a town, the same cast, a picture for each beat, and a
title with one emoji. Everything must stay free.

What is built:

- Free pictures: a new Worker route `GET /image?prompt=...` uses Cloudflare
  Workers AI (`flux-1-schnell`, 4 steps, 1024x1024 JPEG). The free plan gives
  10,000 Neurons a day. The key header `x-image-key` must match `IMAGE_KEY`
  (or `TRIGGER_KEY`). I tested it live with `wrangler dev --remote`: one
  picture in about 2–6 seconds. The NSFW filter is strict, so the pipeline
  sends a safer prompt again when a picture is refused.
- `pipeline/captions.mjs`: 2–3 word caption chunks, Anton font, and the
  prompt builder for scene pictures.
- `02-script.mjs`: long form 90–110 s, 20–24 lines, fixed `cast` field, a
  picture on about every 2nd line; `zack` stays short. The title must end
  with one emoji. Bad scripts are rejected.
- `04-render.mjs`: fetches the Worker pictures, reuses the last picture with
  a stronger zoom when a line has no new picture, slow zoom in/out, contrast
  and vignette, burned Anton captions, a quiet chord music bed, boom and
  whoosh sounds, loudness at -14 LUFS, 1080x1920.
- Workflow: downloads the Anton font, adds `IMAGE_URL` and `IMAGE_KEY`
  (from secret `TRIGGER_KEY`), and has a 25 min timeout.

Checks run: `node --check` on every pipeline file is clean, 23 tests pass in
`yt-automation` (11 Worker, 6 captions, 6 script/render). A local demo render
(ep_006, town, 17 scenes, 9 pictures) finished with a 14 MB MP4.

Not tested yet: a real GitHub Actions run with pictures. The user must add
the GitHub secret `TRIGGER_KEY` (same value as the Worker trigger key).
Without it the render uses a gradient fallback. The free image quota and a
full year of 3 videos a day are untested. Render time on the GitHub runner
is also untested.

Agent wrote all of this session's code, the tests and this entry. I have not
hand-edited any of it.

Follow-up the same day: runs 24–27 (scheduled) failed in `02-script.mjs`.
The free model `nvidia/nemotron-3-super-vl:free` is gone, and a 400 answer
stopped the run instead of trying the next model. `llm.mjs` now tries the
current free models, adds the live `:free` list from OpenRouter at the end,
and moves to the next model on a 400 too. A mock test showed the failover.

Run 28 (by hand) then passed: ep_005, roblox, 24 scenes, private
https://youtu.be/Z2NkpR5FZxY. But the log showed `IMAGE_KEY:` empty, so the
GitHub secret `TRIGGER_KEY` is not set and the video used gradient
backgrounds. The run also showed the long roblox script (191 words) came out
as 48 s, because `03-voice.mjs` still squeezed every voice to fit 60 s. It
now aims for about 90 s on town and roblox (tempo 0.80 to 1.25) and keeps the
60 s fit only on zack. The script check now wants at least 175 words on long
stories.

Run 29 failed in `02-script.mjs`: the free models were slow, one 180 s
timeout ate most of the 300 s total, and no script came back. `llm.mjs` now
gives each model 90 s and the whole call 420 s, so more models get a turn.
The 25 min job limit still fits.

Next:

1. Add GitHub secret `TRIGGER_KEY` so scene pictures load in Actions.
2. Run `yt-short.yml` once by hand and watch the private video.
3. Watch the first 5–7 private videos, then set `UPLOAD_PRIVACY=public`.
