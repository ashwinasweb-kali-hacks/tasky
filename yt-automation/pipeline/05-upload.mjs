// Step 5: upload output/ep_N.mp4 as a YouTube Short with OAuth refresh token.
// Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, and PRIVACY
// (private | unlisted | public; default private).
// In dry-run: checks the files and metadata, makes no network call.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, episode, epNumber, isDryRun, paths, readJson } from './common.mjs';

const a = args();
const dry = isDryRun(a);
const N = epNumber();
const ep = episode(N);
const data = readJson(join(paths.scripts, `ep_${ep}.json`));
const video = join(paths.output, `ep_${ep}.mp4`);
if (!data) throw new Error(`scripts/ep_${ep}.json missing`);
if (!existsSync(video)) throw new Error(`${video} missing. Run 04-render.mjs first.`);

const privacy = ['private', 'unlisted', 'public'].includes(process.env.PRIVACY) ? process.env.PRIVACY : 'private';
const tags = (data.hashtags || []).map((t) => String(t).replace(/^#/, '')).filter(Boolean);
let description = data.description || '';
if (!/#shorts/i.test(description + ' ' + (data.title || ''))) description = (description + '\n\n#shorts').trim();
const snippet = {
  title: (data.title || `Short ${ep}`).slice(0, 95),
  description,
  tags,
  categoryId: '24',
  defaultLanguage: 'en',
  defaultAudioLanguage: 'en',
};
// Settings for monetization: original public content, not made for kids,
// embeddable, standard YouTube license, comments allowed on the watch page.
const meta = {
  snippet,
  status: {
    privacyStatus: privacy,
    selfDeclaredMadeForKids: false,
    license: 'youtube',
    embeddable: true,
    publicStatsViewable: true,
    notifySubscribers: true,
  },
};

if (dry) {
  console.log(`[dry-run] would upload ${video} as "${snippet.title}" privacy=${privacy}, tags=${tags.join(',')}`);
  process.exit(0);
}

// Trim whitespace: pasted secrets can have a trailing newline or space.
const YT_CLIENT_ID = (process.env.YT_CLIENT_ID || '').trim();
const YT_CLIENT_SECRET = (process.env.YT_CLIENT_SECRET || '').trim();
const YT_REFRESH_TOKEN = (process.env.YT_REFRESH_TOKEN || '').trim();
if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) {
  throw new Error('Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN.');
}

// Network errors and 5xx are temporary. Try again, up to 3 times.
async function fetchRetry(url, init, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(120000) });
      if (res.status >= 500 && i < tries - 1) {
        await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
        continue;
      }
      return res;
    } catch (e) {
      lastErr = e;
      if (i < tries - 1) await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
    }
  }
  throw lastErr;
}

const tokRes = await fetchRetry('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: YT_CLIENT_ID,
    client_secret: YT_CLIENT_SECRET,
    refresh_token: YT_REFRESH_TOKEN,
    grant_type: 'refresh_token',
  }),
});
if (!tokRes.ok) throw new Error(`token ${tokRes.status}: ${(await tokRes.text()).slice(0, 300)}`);
const { access_token } = await tokRes.json();

const bytes = readFileSync(video);
const start = await fetchRetry(
  'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
  {
    method: 'POST',
    headers: {
      authorization: `Bearer ${access_token}`,
      'content-type': 'application/json; charset=UTF-8',
      'x-upload-content-type': 'video/mp4',
      'x-upload-content-length': String(bytes.length),
    },
    body: JSON.stringify(meta),
  },
);
if (!start.ok) throw new Error(`upload start ${start.status}: ${(await start.text()).slice(0, 300)}`);
const location = start.headers.get('location');
if (!location) throw new Error('no upload location returned');

const put = await fetchRetry(location, {
  method: 'PUT',
  headers: { 'content-type': 'video/mp4', 'content-length': String(bytes.length) },
  body: bytes,
});
if (!put.ok) throw new Error(`upload ${put.status}: ${(await put.text()).slice(0, 300)}`);
const result = await put.json();
const url = `https://youtu.be/${result.id}`;
console.log(`Uploaded ${result.id} (${result.status?.privacyStatus}): ${url}`);
const log = join(paths.uploads, 'uploaded.txt');
const old = existsSync(log) ? readFileSync(log, 'utf8') : '';
import { writeFileSync } from 'node:fs';
writeFileSync(log, old + `${new Date().toISOString()} ep_${ep} ${result.id} ${privacy} ${snippet.title}\n`);
