# TRACKER

Last updated: 2026-12-14

## Budget — CONFIRMED 2026-12-14

**Laptop only: 3020 fragments = 302 approved hours.** No invite.
`hackatime.config.json` → `budget` is `laptop-only-3020`.

## Where I am

| Number | Value |
| --- | --- |
| Banked fragments (approved) | 0 |
| Submitted, not yet approved | 0 |
| Target | 3020 |
| Approved hours | 0 |
| Tracked hours (Hackatime) | see the AUTO block below |

Submitted is not banked. Only the "approved" column counts.

## Projects

| Project | Status | Hours logged | Fragments expected | Submitted? | Approved? |
| --- | --- | --- | --- | --- | --- |
| Tasky (to-do app, React + Worker) | live at https://tasks.inky-healer.workers.dev, repo pushed, 49 tests green | 7.66 h | 77 | no | no |
| Jarvis (JARVIS-OS assistant + smart glasses) | repo https://github.com/ashwinasweb-kali-hacks/Jarvis | 14.05 h (jarvis 7.02 + jarvis-444-main 7.03) | 140 | no | no |
| CLIPER X OS (Python desktop shell) | repo https://github.com/ashwinasweb-kali-hacks/CLIPER-X-OS | 2.50 h (cleanyourtv 2.47 + cliperx_blueprint 0.03) | 25 | no | no |
| FreeLLMAPI | repo exists, not yet submitted | 32.56 h | 326 | no | no |
| Portfolio page (`portfolio/index.html`) | static page listing Tasky, Jarvis, CLIPER X OS | see Hackatime project `portfolio` | — | no | no |
| YouTube Shorts automation (`yt-automation/`) | GitHub Actions confirmed LLM, voice and render work; upload currently fails at Google OAuth (`invalid_client` / `unauthorized_client`). Local changes add OAuth preflight and wire the workflow dry run; Worker not deployed yet. | see Hackatime project `yt-automation` | — | no | no |

Planned portfolio: 6–10 projects of 15–60 hours each, mixed stacks. Add rows
as projects start.

### Tracked history before week 1 (Hackatime, all time before 2026-12-01)

**Corrected 2026-12-16 from the Hackatime summaries API: 47.47 h before Dec 1,
74.69 h all time (Sep 1.78, Oct 9.56, Nov 36.14, Dec 27.22). None is approved.**

The earlier 17.64 h figure was wrong; it covered only part of the year.

| Project name in Hackatime | Hours (pre-Dec) | Real project? |
| --- | --- | --- |
| FreeLLMAPI | 14.65 | yes, repo exists |
| jarvis-444-main | 7.03 | maybe |
| jarvis | 7.02 | maybe |
| neon-vector-blaster | 5.27 | maybe |
| cleanyourtv | 2.47 | maybe |
| Tasky | 2.25 | yes |
| Default Project, Documents, scratch, ARUMUGAM, index.html, Temp, GTA6, Omni, tools, etc. | 8.78 | junk or unknown names |

Only FreeLLMAPI, Tasky, jarvis, jarvis-444-main, neon-vector-blaster and
cleanyourtv look like projects that could ship. The rest are single-file names,
temp folders and a game copy. Do not put those hours on a submission: a reviewer
opens each project and finds no repo, no README and no demo.

### Known misattribution

- **0.10 h on 2026-12-14** sits under the Hackatime project `arcade-game`, not
  `Tasky`. That is real game work, typed in `D:\files`, not leftover history.
  Count it as game hours, never as Tasky hours.
- **The tracker is Antigravity IDE**, not VS Code. The plugin is there:
  `~/.antigravity-ide/extensions/hackatime.hackatime-time-tracker-30.2.2007`.
  The WakaTime CLI is at `~/.wakatime/wakatime-cli-windows-amd64.exe` (v2.28.5)
  and it answers `--today` with 6m, so the key and the endpoint are good.
- **Last heartbeat sent: 20:58 local, 15:28 UTC on 2026-12-14.** Nothing after
  that, through about 2 h of work.
- **Cause found:** Antigravity's last open folder is `D:\files`, not this
  project. The window with the plugin has a different workspace in it. Edits
  made from a chat window produce no heartbeats.
- **Endpoint is correct:** `hackatime.apiUrl` is unset, so the extension uses
  `https://hackatime.hackclub.com/api/hackatime/v1`. Nothing overrides it.
- **Plugin settings:** only `hackatime.unknownProjectPrompt.dismissedProjects =
  ["d:\\files"]`. No API key in the extension settings, so it falls back to
  `~/.wakatime.cfg`.
- **Fix to try:** open this folder in Antigravity, type, then compare
  `bun run hours`, the mtime on `~/.wakatime/wakatime-internal.cfg`, and
  `wakatime-cli --today`.

## Check

`bun run hours` — pulls Hackatime and rewrites the AUTO block below.

<!-- AUTO:start — written by scripts/hackatime.mjs, run `bun run hours` -->
Generated 2026-12-19 16:18 UTC, range 2026-12-01 → 2026-12-19.

| Project | Tracked | Fragments expected |
| --- | --- | --- |
| FreeLLMAPI | 17.91 h | 179 |
| Tasky | 5.64 h | 56 |
| mobileassistant | 2.69 h | 26 |
| maps | 1.03 h | 10 |
| Other | 0.67 h | 6 |
| perform-a-comprehensive-read-only-audit | 0.12 h | 1 |
| arcade-game | 0.06 h | 0 |
| **Total, since 2026-12-01** | **28.13 h** | **281** |

- Hours approved by a reviewer: **0 h**. Banked fragments: **0** of 3020.
- Left to approve: **302.0 h** (3,020 fragments), in **7.3 weeks**.
- Needed pace: **41.4 h/week** to reach 2027-02-08.
- Last 14 days: **15.31 h** tracked → **7.7 h/week**. At that pace the target date arrives with **246.1 h short** (2,461 fragments).
- Projected finish at the current pace: **2027-09-22**. Reassess on 2027-01-10.
<!-- AUTO:end -->
