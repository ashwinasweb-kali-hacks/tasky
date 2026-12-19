// Shared helpers for the pipeline steps. No dependencies.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function args(argv = process.argv.slice(2)) {
  const out = {};
  for (const a of argv) {
    if (!a.startsWith('--')) continue;
    const i = a.indexOf('=');
    if (i === -1) out[a.slice(2)] = true;
    else out[a.slice(2, i)] = a.slice(i + 1);
  }
  return out;
}

export const isDryRun = (a) => Boolean(a['dry-run']) || process.env.DRY_RUN === '1';

export const paths = {
  ideas: join(ROOT, 'ideas'),
  scripts: join(ROOT, 'scripts'),
  audio: join(ROOT, 'audio'),
  video: join(ROOT, 'video'),
  output: join(ROOT, 'output'),
  uploads: join(ROOT, 'uploads'),
};

export function read(p, fallback = '') {
  return existsSync(p) ? readFileSync(p, 'utf8') : fallback;
}

export function write(p, text) {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
}

export function readJson(p, fallback = null) {
  const t = read(p);
  if (!t.trim()) return fallback;
  return JSON.parse(t);
}

export function writeJson(p, data) {
  write(p, JSON.stringify(data, null, 2) + '\n');
}

/** The episode this run works on. EP_N overrides; else the latest ep_N.json. */
export function epNumber() {
  if (process.env.EP_N) return Number(process.env.EP_N);
  let max = 0;
  if (existsSync(paths.scripts)) {
    for (const f of readdirSync(paths.scripts)) {
      const m = /^ep_(\d+)\.json$/.exec(f);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  return max || 1;
}

/** The number for a NEW episode = max ep_N on disk + 1. */
export function nextEpNumber() {
  if (process.env.EP_N) return Number(process.env.EP_N);
  let max = 0;
  for (const dir of [paths.scripts, paths.output]) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      const m = /^ep_(\d+)/.exec(f);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  return max + 1;
}

export const episode = (n) => String(n).padStart(3, '0');
