// Runs steps 1-5 in order. Pass --dry-run (and --idea="...") to test locally.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { args, epNumber, isDryRun } from './common.mjs';
import { youtubeAccessToken } from './youtube-auth.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const steps = ['01-pick-idea.mjs', '02-script.mjs', '03-voice.mjs', '04-render.mjs', '05-upload.mjs'];

// Reject broken YouTube credentials before spending time on the generated episode.
const accessToken = isDryRun(args()) ? null : await youtubeAccessToken();

// One episode number for the whole run, so every step works on the same files.
if (!process.env.EP_N) process.env.EP_N = String(epNumber());
console.log(`Episode ${process.env.EP_N}`);

for (const step of steps) {
  console.log(`\n== ${step}`);
  const env = step === '05-upload.mjs' && accessToken
    ? { ...process.env, YT_ACCESS_TOKEN: accessToken }
    : process.env;
  const r = spawnSync(process.execPath, [join(here, step), ...process.argv.slice(2)], {
    stdio: 'inherit',
    env,
  });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    console.error(`Step ${step} failed with exit code ${r.status}`);
    process.exit(r.status ?? 1);
  }
}
console.log('\nPipeline done.');
