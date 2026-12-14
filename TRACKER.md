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
Generated 2026-12-14 16:31 UTC, range 2026-12-01 → 2026-12-14.

| Project | Tracked | Fragments expected |
| --- | --- | --- |
| arcade-game | 0.10 h | 1 |
| **Total, since 2026-12-01** | **0.10 h** | **1** |

- Hours approved by a reviewer: **0 h**. Banked fragments: **0** of 3020.
- Left to approve: **302.0 h** (3,020 fragments), in **8.6 weeks**.
- Needed pace: **35.1 h/week** to reach 2027-02-12.
- Last 14 days: **0.10 h** tracked → **0.1 h/week**. At that pace the target date arrives with **301.6 h short** (3,016 fragments).
- Projected finish at the current pace: **not within 5 years at this pace**. Reassess on 2027-01-10.
<!-- AUTO:end -->
