// Step 4: headless render with FFmpeg. Each caption line gets its own AI-made
// picture (from the Worker /image route) with a slow push in or pull out, hard
// cuts on the lines, 2-3 word captions in the lower third, a quiet music bed
// and a few synthesized sound effects. Output: output/ep_N.mp4 (1080x1920).
// No image key or no image service: falls back to the gradient background.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { args, episode, epNumber, isDryRun, paths, readJson } from './common.mjs';
import { buildAss, imagePrompt, safeImagePrompt, sceneDurations } from './captions.mjs';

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

// --- scene pictures (Cloudflare Workers AI through the Worker /image route) ---
const IMAGE_URL = process.env.IMAGE_URL || 'https://yt-short-button.inky-healer.workers.dev/image';
const IMAGE_KEY = process.env.IMAGE_KEY || '';
let imageEnabled = process.env.NO_IMAGES !== '1' && Boolean(IMAGE_KEY && IMAGE_URL);

async function getImage(url, seed) {
  const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}seed=${seed}`, {
    headers: { 'x-image-key': IMAGE_KEY },
    signal: AbortSignal.timeout(120000),
  });
  const type = res.headers.get('content-type') || '';
  if (res.ok && type.startsWith('image/')) {
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 2000 ? buf : null;
  }
  const body = await res.text();
  if (res.status === 401 || res.status === 403) {
    imageEnabled = false;
    console.log(`Image service said ${res.status} (check IMAGE_KEY). Using gradient backgrounds.`);
    return null;
  }
  if (/NSFW/i.test(body)) {
    console.log('Image prompt was refused. Trying a safe picture.');
    return { nsfw: true };
  }
  console.log(`Image failed (${res.status}): ${body.slice(0, 120)}`);
  return null;
}

async function sceneImage(style, scene, seed, castNotes) {
  if (!imageEnabled) return null;
  const url = () => `${IMAGE_URL}?prompt=${encodeURIComponent(imagePrompt(style, scene, castNotes))}`;
  try {
    const first = await getImage(url(), seed);
    if (first && !first.nsfw) return first;
    if (first && first.nsfw) {
      return await getImage(`${IMAGE_URL}?prompt=${encodeURIComponent(safeImagePrompt(style))}`, seed + 1);
    }
  } catch (e) {
    console.log(`Image error: ${e.message}`);
  }
  return null;
}

// --- music bed (quiet, style based) ---
const MUSIC = {
  zack: '0.35*sin(2*PI*55*t)+0.22*sin(2*PI*82.41*t)+0.12*sin(2*PI*110.5*t)*(0.6+0.4*sin(2*PI*0.11*t))',
  town: '0.28*sin(2*PI*220*t)+0.2*sin(2*PI*261.63*t)+0.15*sin(2*PI*329.63*t)*(0.6+0.4*sin(2*PI*0.09*t))',
  roblox: '0.28*sin(2*PI*174.61*t)+0.2*sin(2*PI*220*t)+0.14*sin(2*PI*261.63*t)*(0.6+0.4*sin(2*PI*0.13*t))',
};

const style = data.style || 'town';
const totalAudio = probeDuration(audio);
const scenes = data.scenes;
const durs = scenes.map((s, i) => {
  const fallback = sceneDurations(scenes, totalAudio)[i];
  return Number((s.duration || fallback).toFixed(2));
});

const work = mkdtempSync(join(tmpdir(), 'yt-render-'));
workDir = work;
// Keep the caption font in the work folder so filter paths are plain relative
// names (colons and backslashes in Windows paths break FFmpeg filter parsing).
const fontPath = fontFile();
mkdirSync(join(work, 'fonts'), { recursive: true });
copyFileSync(fontPath, join(work, 'fonts', 'font.ttf'));
const fontName = process.env.CAPTION_FONT || (fontPath.toLowerCase().includes('impact') ? 'Impact' : 'DejaVu Sans');
const segs = [];
let madeImages = 0;
const withSfx = process.env.SFX !== '0' && !a['no-sfx'];

try {
  const castNotes = String(data.cast || '').trim();
  let lastImg = null;
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const dur = durs[i];
    const frames = Math.max(2, Math.round(dur * 30));
    // A scene with its own "image" gets a new picture. An empty "image" reuses
    // the last picture with a closer crop, so a 2 minute story needs ~12 images.
    const own = String(scene.image || '').trim();
    let img = null;
    if (own || !lastImg) {
      img = await sceneImage(style, { ...scene, image: own || scene.text }, 1000 + madeImages, castNotes);
      if (img) {
        madeImages++;
        lastImg = img;
      }
    }
    const used = img || lastImg;
    let vf;
    if (used) {
      writeFileSync(join(work, `s${i}.jpg`), used);
      const zoomIn = i % 2 === 0;
      const range = img ? 0.13 : 0.24;
      const z = zoomIn ? `min(1+${range}*on/${frames},1${String(range).slice(1)})` : `max(1${String(range).slice(1)}-${range}*on/${frames},1.001)`;
      vf =
        'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,' +
        `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=30,` +
        'eq=contrast=1.05:saturation=1.08,vignette=PI/4.6,format=yuv420p';
      ffmpeg([
        '-i', `s${i}.jpg`, '-vf', vf, '-frames:v', String(frames),
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30',
        `s${i}.mp4`,
      ]);
    } else {
      const [c0, c1] = scene.color || ['0x0f172a', '0x7c3aed'];
      ffmpeg([
        '-f', 'lavfi',
        '-i', `gradients=s=1080x1920:c0=${c0}:c1=${c1}:x0=0:y0=0:x1=1080:y1=1920:d=${dur}:r=30`,
        '-t', String(dur),
        '-vf', 'vignette=PI/4.6,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-r', '30',
        `s${i}.mp4`,
      ]);
    }
    segs.push(`s${i}.mp4`);
  }
  if (withSfx && madeImages === 0) console.log('No scene images were made; using gradient backgrounds.');

  writeFileSync(join(work, 'list.txt'), segs.map((s) => `file '${s}'`).join('\n') + '\n');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'silent.mp4']);

  writeFileSync(join(work, 'captions.ass'), buildAss(scenes, durs, { font: fontName }));

  // Quiet music bed made from a soft chord, with a fade in and a fade out.
  const T = Math.max(1, durs.reduce((x, y) => x + y, 0));
  const expr = MUSIC[style] || MUSIC.town;
  const fadeOut = Math.max(0, T - 1.6);
  ffmpeg([
    '-f', 'lavfi', '-i', `aevalsrc=${expr}:s=44100:d=${T.toFixed(2)}`,
    '-af', `lowpass=f=900,afade=t=in:st=0:d=1.0,afade=t=out:st=${fadeOut.toFixed(2)}:d=1.6`,
    '-ar', '44100', '-ac', '1', 'music.wav',
  ]);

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

  // SFX cues: a boom on the first line, a short whoosh on every cut, a boom every 4th line.
  const cues = [];
  if (withSfx) {
    cues.push({ file: 'boom.wav', at: 0.05, vol: 0.7 });
    let t = 0;
    for (let i = 0; i < durs.length; i++) {
      if (i > 0) {
        cues.push({ file: 'whoosh.wav', at: Math.max(0, t - 0.05), vol: 0.35 });
        if (i % 4 === 0) cues.push({ file: 'boom.wav', at: t, vol: 0.55 });
      }
      t += durs[i];
    }
  }

  const out = join(paths.output, `ep_${ep}.mp4`);
  const sfxInputs = cues.flatMap((c) => ['-i', c.file]);
  const mix = ['[a0]', '[a1]', ...cues.map((_, k) => `[x${k}]`)];
  const sfxFilters = cues.map((c, k) => {
    const ms = Math.round(c.at * 1000);
    return `[${k + 3}:a]adelay=${ms}|${ms},volume=${c.vol}[x${k}]`;
  });
  const filter = [
    '[0:v]ass=captions.ass:fontsdir=fonts[v]',
    '[1:a]aresample=44100,apad[a0]',
    '[2:a]aresample=44100,volume=0.5[a1]',
    ...sfxFilters,
    `${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]`,
  ].join(';');
  // apad pads the voice with silence so -shortest ends at the end of the video.
  ffmpeg([
    '-i', 'silent.mp4',
    '-i', audio,
    '-i', 'music.wav',
    ...sfxInputs,
    '-filter_complex', filter,
    '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    out,
  ]);
  const secs = probeDuration(out);
  console.log(
    `Wrote output/ep_${ep}.mp4 (${style}, ${scenes.length} scenes, ${secs.toFixed(1)}s, voice ${totalAudio.toFixed(1)}s, ` +
      `${madeImages} images, music bed, ${cues.length} sound effects)`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
