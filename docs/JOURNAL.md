# Tasky journal

Entries for the PHANTOM submission form. One entry per work session.
Tracked Tasky time: **5.41 h** on Hackatime (2026-12-01 → 2026-12-15).
Target: about 100 characters per logged hour (541+ characters total).

---

**2026-12-01 · 6 min tracked**

Set up the Tasky project folder and Hackatime tracking. Checked that the
editor sends heartbeats under the `Tasky` project name.

---

**2026-12-06 → 2026-12-13 · 3.7 h tracked**

Built the Tasky app: task data and reducer (add, update, toggle, remove),
the sidebar with Smart Lists, the frosted add bar, the task rows and the
living style guide page. Opened the running app in the browser and fixed
layout and state problems I found there. The time comes from my own typing
in the editor under the `Tasky` project.

---

**2026-12-14 · 1.41 h tracked**

Turned a friend's test file into 17 tests for my real reducer. Five failed
and were real bugs: untrimmed titles, blank titles accepted, `update`
accepting spaces, a padded title staying padded, and an unknown action
returning `undefined`. Fixed all five in `src/app/store.ts`. Also fixed
`scripts/postbuild.mjs`, which built a broken Windows path and failed the
build; switched it to `fileURLToPath`. Moved the 200-character title cap
into the reducer so every caller gets it, and kept emoji whole. Typed
`Buy milk #errands.` in the add bar and saw the full stop stop the tag
from working: fixed `quickAdd.ts` to strip trailing punctuation before
matching `#tag` and `!high`.

---

**2026-12-15 · 12 min tracked**

Added `LICENSE` (MIT), `docs/DEMO.md` (60-second demo script) and the
"Why I built it" section in the README. Fixed the deploy: the build removed
`.map` files but left `//# sourceMappingURL=` comments behind, so the
Worker upload failed; `postbuild.mjs` now strips the comment too. Claimed
the Cloudflare worker so the live link stops expiring. Switched from
Antigravity to VS Code with the WakaTime extension after my Antigravity
account was banned. Typed one test by hand: removing an unknown id must
return the same state. It failed; the agent fixed `remove` and `removeMany`
to return the old state when nothing matches. 35 tests pass, typecheck
clean.

---

**2026-12-16 · 0 h tracked yet**

Took the 1440×900 thumbnail from the live app. Found that the tracker was
labelling my own keystrokes as "AI coding"; set `sync_ai_disabled = true`
and confirmed Hackatime now shows the last 7 days as coding only.
