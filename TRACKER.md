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
| YouTube Shorts automation (`yt-automation/`) | live: schedule makes 3 private Shorts a day (runs 17, 19–22 passed); Worker on Cloudflare with free AI scene pictures (`/image`); long-form story update, 23 tests pass; APK not yet on phone | see Hackatime project `yt-automation` | — | no | no |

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
Generated 2026-12-25 02:59 UTC, range 2026-12-01 → 2026-12-25.

| Project | Tracked | Fragments expected |
| --- | --- | --- |
| FreeLLMAPI | 17.99 h | 179 |
| game test | 8.12 h | 81 |
| mobileassistant | 5.99 h | 59 |
| Tasky | 5.64 h | 56 |
| MyProject | 2.82 h | 28 |
| Other | 2.09 h | 20 |
| \ | 1.21 h | 12 |
| maps | 1.03 h | 10 |
| jarvis-444-main | 0.89 h | 8 |
| perform-a-comprehensive-read-only-audit | 0.12 h | 1 |
| arcade-game | 0.06 h | 0 |
| avi10 | 0.03 h | 0 |
| **Total, since 2026-12-01** | **46.00 h** | **460** |

- Hours approved by a reviewer: **0 h**. Banked fragments: **0** of 3020.
- Left to approve: **302.0 h** (3,020 fragments), in **6.4 weeks**.
- Needed pace: **47.2 h/week** to reach 2027-02-08.
- Last 14 days: **30.09 h** tracked → **15.0 h/week**. At that pace the target date arrives with **205.7 h short** (2,057 fragments).
- Projected finish at the current pace: **2027-05-15**. Reassess on 2027-01-10.
<!-- AUTO:end -->
