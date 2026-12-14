#!/usr/bin/env node
// Pull tracked time from Hackatime and rewrite the AUTO block in TRACKER.md.
//
//   bun run hours          (or: node scripts/hackatime.mjs)
//
// The API key comes from HACKATIME_API_KEY, else from ~/.wakatime.cfg
// (the same key the editor plugin uses). The key is never printed or written.
// Tracked time is NOT approved time: only a reviewer turns hours into fragments.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const API = 'https://hackatime.hackclub.com/api/hackatime/v1'
const CFG_PATH = join(ROOT, 'hackatime.config.json')
const TRACKER = join(ROOT, 'TRACKER.md')
const DATA = join(ROOT, 'data', 'hackatime.json')

function apiKey() {
  if (process.env.HACKATIME_API_KEY?.trim()) return process.env.HACKATIME_API_KEY.trim()
  const cfg = join(homedir(), '.wakatime.cfg')
  if (!existsSync(cfg)) {
    throw new Error('No HACKATIME_API_KEY set and no ~/.wakatime.cfg. Run https://hackatime.hackclub.com/setup first.')
  }
  const line = readFileSync(cfg, 'utf8')
    .split(/\r?\n/)
    .find((l) => /^\s*api_key\s*=/.test(l))
  if (!line) throw new Error('No api_key line in ~/.wakatime.cfg.')
  return line.slice(line.indexOf('=') + 1).trim()
}

const day = (d) => d.toISOString().slice(0, 10)
const today = () => day(new Date())

/** Summaries are requested in 30-day chunks so no range gets too wide. */
async function fetchSummaries(key, start, end) {
  const out = []
  let cur = new Date(`${start}T00:00:00Z`)
  const last = new Date(`${end}T00:00:00Z`)
  while (cur <= last) {
    const chunkEnd = new Date(Math.min(cur.getTime() + 29 * 864e5, last.getTime()))
    const url = `${API}/users/current/summaries?start=${day(cur)}&end=${day(chunkEnd)}`
    const res = await fetch(url, { headers: { Authorization: `Bearer ${key}` } })
    if (!res.ok) throw new Error(`Hackatime ${res.status} for ${day(cur)}..${day(chunkEnd)}: ${await res.text()}`)
    const body = await res.json()
    out.push(...(body.data ?? []))
    cur = new Date(chunkEnd.getTime() + 864e5)
  }
  return out
}

const daysBetween = (a, b) =>
  Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 864e5)

function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return day(d)
}

function totals(summaries) {
  const byProject = new Map()
  let seconds = 0
  for (const s of summaries) {
    const secs = s.grand_total?.total_seconds ?? 0
    seconds += secs
    for (const p of s.projects ?? []) {
      const name = p.name || '(no project)'
      byProject.set(name, (byProject.get(name) ?? 0) + (p.total_seconds ?? 0))
    }
  }
  return {
    seconds,
    byProject: [...byProject].sort((a, b) => b[1] - a[1]),
  }
}

const h = (secs) => (secs / 3600).toFixed(2)
const table = (rows) =>
  ['| Project | Tracked | Fragments expected |', '| --- | --- | --- |', ...rows].join('\n')

const cfg = JSON.parse(readFileSync(CFG_PATH, 'utf8'))
const key = apiKey()
const summaries = await fetchSummaries(key, cfg.tracked_start, today())
const all = totals(summaries)

const recentStart = addDays(today(), -13)
const recent = totals(summaries.filter((s) => (s.range?.date ?? '') >= recentStart))

const perHour = cfg.fragments_per_hour
const targetFragments = cfg.fragment_target
const targetHours = targetFragments / perHour
const approvedHours = cfg.approved_hours ?? 0
const remainingHours = Math.max(0, targetHours - approvedHours)
const weeksToTarget = Math.max(1, Math.round(daysBetween(today(), cfg.targetDate) / 7 * 10) / 10)
const requiredPerWeek = remainingHours / weeksToTarget
const recentPerWeek = (recent.seconds / 3600 / 14) * 7
// What the current pace actually delivers by the target date, and the gap.
const projectedHours = approvedHours + recentPerWeek * weeksToTarget
const shortfallHours = Math.max(0, targetHours - projectedHours)
const shortfallFragments = Math.round(shortfallHours * perHour)
const weeksAtPace = recentPerWeek > 0 ? remainingHours / recentPerWeek : Infinity
const finish =
  !Number.isFinite(weeksAtPace) || weeksAtPace * 7 > 1825
    ? 'not within 5 years at this pace'
    : addDays(today(), Math.ceil(weeksAtPace * 7))
const reassessDue = today() >= cfg.reassessOn

const projectRows = all.byProject.map(
  ([name, secs]) => `| ${name} | ${h(secs)} h | ${Math.floor((secs / 3600) * perHour)} |`,
)
projectRows.push(`| **Total, since ${cfg.tracked_start}** | **${h(all.seconds)} h** | **${Math.floor((all.seconds / 3600) * perHour)}** |`)

const block = `<!-- AUTO:start — written by scripts/hackatime.mjs, run \`bun run hours\` -->
Generated ${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC, range ${cfg.tracked_start} → ${today()}.

${table(projectRows)}

- Hours approved by a reviewer: **${approvedHours} h**. Banked fragments: **${cfg.approved_fragments ?? 0}** of ${targetFragments}.
- Left to approve: **${remainingHours.toFixed(1)} h** (${(targetFragments - (cfg.approved_fragments ?? 0)).toLocaleString('en-US')} fragments), in **${weeksToTarget} weeks**.
- Needed pace: **${requiredPerWeek.toFixed(1)} h/week** to reach ${cfg.targetDate}.
- Last 14 days: **${h(recent.seconds)} h** tracked → **${recentPerWeek.toFixed(1)} h/week**. At that pace the target date arrives with **${shortfallHours.toFixed(1)} h short** (${shortfallFragments.toLocaleString('en-US')} fragments).
- Projected finish at the current pace: **${finish}**. Reassess on ${cfg.reassessOn}${reassessDue ? ' — **due now**' : ''}.
<!-- AUTO:end -->`

mkdirSync(dirname(DATA), { recursive: true })
writeFileSync(
  DATA,
  JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      total_seconds: all.seconds,
      recent_14d_seconds: recent.seconds,
      projects: all.byProject.map(([name, seconds]) => ({ name, seconds })),
    },
    null,
    2,
  ) + '\n',
)

const tracker = readFileSync(TRACKER, 'utf8')
const re = /<!-- AUTO:start[\s\S]*?<!-- AUTO:end -->/
const next = re.test(tracker) ? tracker.replace(re, block) : `${tracker.trimEnd()}\n\n${block}\n`
writeFileSync(TRACKER, next)

console.log(`Tracked since ${cfg.tracked_start}: ${h(all.seconds)} h (${all.seconds} s)`)
console.log(`Last 14 days: ${h(recent.seconds)} h → ${recentPerWeek.toFixed(1)} h/week`)
console.log(`Needed: ${requiredPerWeek.toFixed(1)} h/week for the next ${weeksToTarget} weeks (target ${cfg.targetDate})`)
console.log(`Shortfall at the current pace: ${shortfallHours.toFixed(1)} h / ${shortfallFragments} fragments`)
console.log(`By project: ${all.byProject.map(([n, s]) => `${n}=${h(s)}h`).join(', ') || '(none)'}`)
console.log(`Wrote ${DATA} and the AUTO block in TRACKER.md`)
