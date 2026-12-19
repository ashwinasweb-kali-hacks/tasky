// Daily check: subscribers, views, videos and watch hours (last 365 days),
// compared with the playbook monetization tiers.
// Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN.
// Scope needed on the refresh token: youtube.readonly + yt-analytics.readonly.
// Dry-run: node monitor.mjs --dry-run --subs=120 --hours=450
//
// Note: YouTube has no API field for "monetization is on". This script tells
// you when the numbers reach a tier so you can apply. After you apply, check
// YouTube Studio > Earn by hand for the approval itself.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { args, paths } from './common.mjs';

export const TIERS = {
  tier1: { subs: 500, hours: 3000 },
  tier2: { subs: 1000, hours: 4000 },
};

export function assess(subs, hours) {
  const s = Number(subs) || 0;
  const h = Number(hours) || 0;
  if (s >= TIERS.tier2.subs && h >= TIERS.tier2.hours) {
    return { status: 'READY_TIER2', label: 'Tier 2: full monetization (ads on Shorts feed and watch page)', next: null };
  }
  if (s >= TIERS.tier1.subs && h >= TIERS.tier1.hours) {
    return {
      status: 'READY_TIER1',
      label: 'Tier 1: apply now (Super Thanks, memberships, Super Chat)',
      next: { tier: 'tier2', subsShort: TIERS.tier2.subs - s, hoursShort: Math.max(0, TIERS.tier2.hours - h) },
    };
  }
  const afterTier1 = {
    subsShort: Math.max(0, TIERS.tier1.subs - s),
    hoursShort: Math.max(0, TIERS.tier1.hours - h),
  };
  return { status: 'NOT_YET', label: 'Tier 1 not reached yet', next: { tier: 'tier1', ...afterTier1 } };
}

export function renderReport({ date, subs, views, videos, hours, a }) {
  const next = a.next
    ? `\nNext (${a.next.tier}): need **${a.next.subsShort}** more subscribers and **${a.next.hoursShort.toFixed(1)}** more watch hours.\n`
    : '\nYou are at the top tier.\n';
  return (
    `# Monetization check — ${date}\n\n` +
    `| Number | Value |\n| --- | --- |\n` +
    `| Status | **${a.status}** — ${a.label} |\n` +
    `| Subscribers | ${subs} (Tier 1: 500, Tier 2: 1,000) |\n` +
    `| Watch hours, last 365 days | ${hours.toFixed(1)} (Tier 1: 3,000, Tier 2: 4,000) |\n` +
    `| Views | ${views} |\n| Videos | ${videos} |\n` +
    next +
    `\nMonetization on/off is not in the API. After you apply, check YouTube Studio > Earn by hand.\n`
  );
}

async function token() {
  const { YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN } = process.env;
  if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) {
    throw new Error('Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN.');
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: YT_CLIENT_ID,
      client_secret: YT_CLIENT_SECRET,
      refresh_token: YT_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`token ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).access_token;
}

async function main() {
  const a = args();
  const dry = Boolean(a['dry-run']) || process.env.DRY_RUN === '1';
  let subs, views, videos, hours;

  if (dry) {
    subs = Number(a.subs ?? 0);
    views = Number(a.views ?? 0);
    videos = Number(a.videos ?? 0);
    hours = Number(a.hours ?? 0);
  } else {
    const access = await token();
    const ch = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
      { headers: { authorization: `Bearer ${access}` } },
    );
    if (!ch.ok) throw new Error(`channels ${ch.status}: ${(await ch.text()).slice(0, 300)}`);
    const item = (await ch.json()).items?.[0];
    if (!item) throw new Error('No channel on this Google account.');
    subs = Number(item.statistics.subscriberCount ?? 0);
    views = Number(item.statistics.viewCount ?? 0);
    videos = Number(item.statistics.videoCount ?? 0);

    const end = new Date();
    const start = new Date(end.getTime() - 365 * 864e5);
    const day = (d) => d.toISOString().slice(0, 10);
    const an = await fetch(
      'https://youtubeanalytics.googleapis.com/v2/reports?' +
        new URLSearchParams({
          ids: 'channel==MINE',
          startDate: day(start),
          endDate: day(end),
          metrics: 'estimatedMinutesWatched',
        }),
      { headers: { authorization: `Bearer ${access}` } },
    );
    if (!an.ok) {
      throw new Error(
        `analytics ${an.status}: ${(await an.text()).slice(0, 300)}. ` +
          'The refresh token needs the yt-analytics.readonly scope.',
      );
    }
    const minutes = Number((await an.json()).rows?.[0]?.[0] ?? 0);
    hours = minutes / 60;
  }

  const result = assess(subs, hours);
  const date = new Date().toISOString().slice(0, 10);
  const report = renderReport({ date, subs, views, videos, hours, a: result });
  console.log(report);
  console.log(`STATUS=${result.status}`);

  if (dry) return;

  mkdirSync(paths.uploads, { recursive: true });
  const file = join(paths.uploads, 'monetization.md');
  const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
  writeFileSync(file, report);
  const oldStatus = /Status \| \*\*([A-Z_0-9]+)\*\*/.exec(old)?.[1] ?? '';
  if (oldStatus !== result.status) console.log(`STATUS CHANGED: ${oldStatus || '(none)'} -> ${result.status}`);
  writeFileSync(
    join(paths.uploads, 'monetization.log'),
    (existsSync(join(paths.uploads, 'monetization.log')) ? readFileSync(join(paths.uploads, 'monetization.log'), 'utf8') : '') +
      `${date} ${result.status} subs=${subs} hours=${hours.toFixed(1)} views=${views} videos=${videos}\n`,
  );
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('monitor.mjs')) {
  await main();
}
