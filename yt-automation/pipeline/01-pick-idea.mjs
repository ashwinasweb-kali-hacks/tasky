// Step 1: pick one idea and remember it in ideas/history.txt.
// Styles rotate (town -> zack -> roblox -> town ...) unless --style / STYLE
// picks one. In dry-run with no --idea, uses a small built-in demo idea.
import { join } from 'node:path';
import { args, isDryRun, paths, read, write, writeJson } from './common.mjs';
import { askJson, llmConfigured } from './llm.mjs';

export const STYLES = {
  town: 'Give 10 new "In this town" ideas. Each has one town, one strange rule, one kid who breaks it. One line each.',
  zack:
    'Give 10 ideas for dark-fact 60 second shorts (Zack D. Films style): one surprising fact about the body, ' +
    'the deep sea, space, history or an everyday danger, with a dark twist at the end. One line each.',
  roblox:
    'Give 10 story ideas for Roblox-style shorts: a player finds a strange game, server or rule, and breaks it. One line each.',
};

const DEMO = {
  town: 'In this town, nobody may be outside after the bell rings. One kid stays out to find his lost dog.',
  zack: 'What happens to your body if you sink to the bottom of the ocean without a suit.',
  roblox: 'In a Roblox obby, one door only opens if you stop moving. A player waits under it.',
};

const a = args();
const dry = isDryRun(a);
const historyPath = join(paths.ideas, 'history.txt');
const history = read(historyPath)
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);
// Old history lines start with "[style] " — the style is part of the line now.
const pastIdeas = history.map((l) => l.replace(/^\[[a-z]+\]\s*/, ''));

const names = Object.keys(STYLES);
const wanted = String(a.style || process.env.STYLE || '').toLowerCase();
const style = names.includes(wanted) ? wanted : names[pastIdeas.length % names.length];

let idea = (a.idea || process.env.IDEA || '').trim();

if (!idea && llmConfigured() && !dry) {
  // Keep the prompt small: a year of 3 videos a day is over 1000 past ideas.
  const recent = pastIdeas.slice(-60);
  const seen = new Set(pastIdeas.map((x) => x.trim().toLowerCase()));
  const out = await askJson(
    'You write short video ideas for vertical shorts. Always reply with JSON only.',
    `${STYLES[style]}\n` +
      `Do not repeat any of these past ideas:\n${recent.join('\n') || '(none)'}\n` +
      `Reply as {"ideas":["...","..."]}`,
    { validate: (d) => (Array.isArray(d.ideas) && d.ideas.some((x) => typeof x === 'string' && x.trim()) ? null : 'no ideas') },
  );
  const list = (out.ideas || []).filter((x) => typeof x === 'string' && x.trim());
  if (!list.length) throw new Error('LLM returned no ideas');
  write(join(paths.ideas, 'today.md'), '# Ideas\n\n' + list.map((x, i) => `${i + 1}. ${x}`).join('\n') + '\n');
  idea = (list.find((x) => !seen.has(x.trim().toLowerCase())) || list[0]).trim();
}

if (!idea && dry) idea = DEMO[style];
if (!idea) throw new Error('No idea. Pass --idea="..." or set LLM_API_KEY.');

const line = `[${style}] ${idea}`;
if (!history.includes(line)) {
  write(historyPath, [...history, line].join('\n') + '\n');
}
writeJson(join(paths.ideas, 'current.json'), { idea, style });
console.log(`Style: ${style}\nIdea: ${idea}`);
