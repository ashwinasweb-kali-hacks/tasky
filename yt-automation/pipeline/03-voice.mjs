// Step 3: Piper TTS -> audio/ep_N.raw.wav, then FFmpeg pitch + tempo ->
// audio/ep_N.wav. Long stories (town, roblox) aim for about 90 s; the short
// dark-fact style (zack) is sped up to fit 60 s.
// Voice pitch by style: zack = deep narrator, town/roblox = pitched up.
// In dry-run with no Piper, makes a silent track of the estimated length.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { args, episode, epNumber, isDryRun, paths, readJson } from './common.mjs';

const a = args();
const dry = isDryRun(a);
const N = epNumber();
const ep = episode(N);
const data = readJson(join(paths.scripts, `ep_${ep}.json`));
if (!data) throw new Error(`Run 02-script.mjs first (scripts/ep_${ep}.json missing).`);
const style = data.style || 'town';

const narration = readFileSync(join(paths.scripts, `ep_${ep}.txt`), 'utf8').trim();
const raw = join(paths.audio, `ep_${ep}.raw.wav`);
const out = join(paths.audio, `ep_${ep}.wav`);

function run(cmd, argv) {
  const r = spawnSync(cmd, argv, { stdio: ['pipe', 'inherit', 'inherit'], input: null });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} exited ${r.status}`);
}

function duration(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const d = Number((r.stdout || '').trim());
  return Number.isFinite(d) && d > 0 ? d : 0;
}

const model = process.env.PIPER_MODEL || join(paths.audio, 'en_US-amy-medium.onnx');
const hasPiper = (() => {
  const r = spawnSync(process.env.PIPER_BIN || 'piper', ['--help'], { stdio: 'ignore' });
  return !r.error && r.status === 0;
})();

if (hasPiper && existsSync(model)) {
  const r = spawnSync(process.env.PIPER_BIN || 'piper', ['--model', model, '--output_file', raw], {
    input: narration + '\n',
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  if (r.status !== 0) throw new Error('piper failed');
} else if (dry) {
  const seconds = Math.min(68, Math.max(4, Math.round(narration.split(/\s+/).length * 0.4)));
  console.log(`Piper not found; dry-run makes ${seconds}s of silence.`);
  spawnSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=22050:cl=mono:d=${seconds}`, '-c:a', 'pcm_s16le', raw],
    { stdio: 'inherit' },
  );
} else {
  throw new Error('Piper is not installed or the model is missing. Set PIPER_BIN and PIPER_MODEL.');
}

// Set the character of the voice and the length.
const rawDur = duration(raw) || 1;
const longForm = style !== 'zack';
const pitch = longForm ? 1.08 : 0.94;
let tempo;
if (longForm) {
  // Aim for about 90 s, but stay in a natural range (tempo 0.80 to 1.25).
  const afterPitch = rawDur / pitch;
  tempo = Math.min(1.25, Math.max(0.8, afterPitch / 90));
} else {
  const fit = rawDur > 60 ? Math.min(1.6, rawDur / 58) : 1;
  tempo = 1.02 * fit;
}
const filters = pitch === 1 ? [] : [`asetrate=22050*${pitch}`, 'aresample=44100'];
if (tempo !== 1) filters.push(`atempo=${tempo.toFixed(3)}`);
if (!filters.length) filters.push('anull');
run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-filter:a', filters.join(','), out]);
console.log(
  `Wrote audio/ep_${ep}.wav (${style} voice, ${duration(out).toFixed(1)}s, pitch x${pitch}, tempo x${tempo.toFixed(2)})`,
);
