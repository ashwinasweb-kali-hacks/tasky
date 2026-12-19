// Step 4: headless render with FFmpeg. Each scene = gradient background + big
// wrapped caption, timed to the voice track. Output: output/ep_N.mp4 (1080x1920).
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { args, episode, epNumber, isDryRun, paths, readJson } from './common.mjs';

const a = args();
const dry = isDryRun(a);
const N = epNumber();
const ep = episode(N);
const data = readJson(join(paths.scripts, `ep_${ep}.json`));
const audio = join(paths.audio, `ep_${ep}.wav`);
if (!data) throw new Error(`Run 02-script.mjs first (scripts/ep_${ep}.json missing).`);
if (!existsSync(audio)) throw new Error(`Run 03-voice.mjs first (${audio} missing).`);

export function wrap(text, maxChars = 16) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (line && (line + ' ' + w).length > maxChars) {
      lines.push(line);
      line = w;
    } else {
      line = line ? line + ' ' + w : w;
    }
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

let workDir = process.cwd();
function ffmpeg(argv) {
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...argv], {
    stdio: 'inherit',
    cwd: workDir,
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`ffmpeg exited ${r.status}`);
}

function probeDuration(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const d = Number((r.stdout || '').trim());
  return Number.isFinite(d) && d > 0 ? d : 5;
}

function fontFile() {
  const candidates = [
    process.env.FONT_PATH,
    'C:/Windows/Fonts/impact.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/System/Library/Fonts/Supplemental/Impact.ttf',
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return c.replace(/\\/g, '/');
  throw new Error('No bold font found. Set FONT_PATH.');
}

const totalAudio = probeDuration(audio);
const scenes = data.scenes;
const weights = scenes.map((s) => Math.max(3, s.text.length));
const sumW = weights.reduce((x, y) => x + y, 0);

const work = mkdtempSync(join(tmpdir(), 'yt-render-'));
workDir = work;
// Copy the font into the work folder so filter paths are plain relative names
// (colons and backslashes in Windows paths break FFmpeg filter parsing).
copyFileSync(fontFile(), join(work, 'font.ttf'));
const segs = [];
const durs = [];
const withSfx = process.env.SFX !== '0' && !a['no-sfx'];

try {
  scenes.forEach((scene, i) => {
    const dur = Number((scene.duration || (totalAudio * weights[i]) / sumW).toFixed(2));
    durs.push(dur);
    writeFileSync(join(work, `s${i}.txt`), wrap(scene.text));
    const [c0, c1] = scene.color || ['0x0f172a', '0x7c3aed'];
    const vf =
      `drawtext=fontfile=font.ttf:textfile=s${i}.txt:fontcolor=white:fontsize=84:` +
      `line_spacing=16:borderw=8:bordercolor=black@0.9:x=(w-text_w)/2:y=(h-text_h)/2`;
    ffmpeg([
      '-f', 'lavfi',
      '-i', `gradients=s=1080x1920:c0=${c0}:c1=${c1}:x0=0:y0=0:x1=1080:y1=1920:d=${dur}:r=30`,
      '-t', String(dur),
      '-vf', vf,
      '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30',
      `s${i}.mp4`,
    ]);
    segs.push(`s${i}.mp4`);
  });

  writeFileSync(join(work, 'list.txt'), segs.map((s) => `file '${s}'`).join('\n') + '\n');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', 'silent.mp4']);

  // Synthesized sound effects: a low boom and a noise whoosh (no audio files needed).
  if (withSfx) {
    ffmpeg([
      '-f', 'lavfi', '-i', 'sine=f=52:d=0.7',
      '-af', 'afade=t=out:st=0:d=0.7,volume=0.9,lowpass=f=140',
      '-ar', '44100', '-ac', '1', 'boom.wav',
    ]);
    ffmpeg([
      '-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=pink:a=0.7',
      '-af', 'afade=t=in:st=0:d=0.12,afade=t=out:st=0.15:d=0.3,highpass=f=500,volume=0.45',
      '-ar', '44100', '-ac', '1', 'whoosh.wav',
    ]);
  }

  // SFX cues: boom at the start, a whoosh on every scene change, a boom every 3rd.
  const cues = [];
  if (withSfx) {
    cues.push({ file: 'boom.wav', at: 0.05, vol: 0.8 });
    let t = 0;
    for (let i = 0; i < durs.length; i++) {
      if (i > 0) {
        cues.push({ file: 'whoosh.wav', at: Math.max(0, t - 0.05), vol: 0.55 });
        if (i % 3 === 0) cues.push({ file: 'boom.wav', at: t, vol: 0.6 });
      }
      t += durs[i];
    }
  }

  const out = join(paths.output, `ep_${ep}.mp4`);
  const sfxInputs = cues.flatMap((c) => ['-i', c.file]);
  const sfxFilters = cues
    .map((c, k) => {
      const ms = Math.round(c.at * 1000);
      return `[${k + 2}:a]adelay=${ms}|${ms},volume=${c.vol}[x${k}]`;
    })
    .join(';');
  const mixInputs = ['[a0]', ...cues.map((_, k) => `[x${k}]`)].join('');
  const filter = cues.length
    ? `[1:a]aresample=44100,apad[a0];${sfxFilters};${mixInputs}amix=inputs=${cues.length + 1}:normalize=0:duration=first[a]`
    : '[1:a]aresample=44100,apad[a]';
  // apad pads the voice with silence so -shortest ends at the end of the video.
  ffmpeg([
    '-i', 'silent.mp4',
    '-i', audio,
    ...sfxInputs,
    '-filter_complex', filter,
    '-map', '0:v', '-map', '[a]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    out,
  ]);
  const secs = probeDuration(out);
  console.log(
    `Wrote output/ep_${ep}.mp4 (${(data.style || 'town')}, ${scenes.length} scenes, ${secs.toFixed(1)}s, voice ${totalAudio.toFixed(1)}s, ${cues.length} sound effects)`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
