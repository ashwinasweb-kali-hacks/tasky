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
| Tasky (to-do app, React + Worker) | building: 17 reducer tests green, build green, not shipped | see AUTO block | — | no | no |

Planned portfolio: 6–10 projects of 15–60 hours each, mixed stacks. Add rows
as projects start.

### Tracked history before week 1 (Hackatime, 2026-01-01 → 2026-12-14)

**17.64 h total, on 33 active days. None of it is approved.**

| Project name in Hackatime | Hours | Real project? |
| --- | --- | --- |
| jarvis | 7.02 | maybe |
| neon-vector-blaster | 5.27 | maybe |
| scratch | 1.39 | no repo |
| ARUMUGAM | 1.28 | ? |
| index.html | 0.98 | junk name |
| Temp, bin, tools, Omni, omni | 0.76 | junk name |
| GTA6.Xbox…, windows-12 | 0.51 | not ours |
| arcade-game | 0.10 | game, needs a repo |
| 11 more names | 0.33 | junk or unknown |

Only `jarvis` and `neon-vector-blaster` look like projects that could ship. The
rest are single-file names, temp folders and a game copy. Do not put those hours
on a submission: a reviewer opens each project and finds no repo, no README and
no demo.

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
Generated 2026-12-15 15:53 UTC, range 2026-12-01 → 2026-12-15.

| Project | Tracked | Fragments expected |
| --- | --- | --- |
| FreeLLMAPI | 17.64 h | 176 |
| Tasky | 5.28 h | 52 |
| mobileassistant | 2.68 h | 26 |
| maps | 1.03 h | 10 |
| perform-a-comprehensive-read-only-audit | 0.12 h | 1 |
| arcade-game | 0.06 h | 0 |
| **Total, since 2026-12-01** | **26.81 h** | **268** |

- Hours approved by a reviewer: **0 h**. Banked fragments: **0** of 3020.
- Left to approve: **302.0 h** (3,020 fragments), in **7.9 weeks**.
- Needed pace: **38.2 h/week** to reach 2027-02-08.
- Last 14 days: **26.06 h** tracked → **13.0 h/week**. At that pace the target date arrives with **199.1 h short** (1,991 fragments).
- Projected finish at the current pace: **2027-05-27**. Reassess on 2027-01-10.
<!-- AUTO:end -->
