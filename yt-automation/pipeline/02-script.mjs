// Step 2: write a 55-60 second narration, the scene list and the YouTube
// metadata for the chosen style (town | zack | roblox).
// Outputs: scripts/ep_N.txt, scripts/ep_N.json, uploads/ep_N.md
import { join } from 'node:path';
import { args, episode, nextEpNumber, isDryRun, paths, readJson, write, writeJson } from './common.mjs';
import { askJson, llmConfigured } from './llm.mjs';

const a = args();
const dry = isDryRun(a);
const N = nextEpNumber();
const ep = episode(N);
const current = readJson(join(paths.ideas, 'current.json'));
if (!current?.idea) throw new Error('Run 01-pick-idea.mjs first.');
const style = ['town', 'zack', 'roblox'].includes(current.style) ? current.style : 'town';

const PALETTES = {
  town: [
    ['0x0f172a', '0x7c3aed'],
    ['0x1e1b4b', '0xdb2777'],
    ['0x052e16', '0x0d9488'],
    ['0x450a0a', '0xf59e0b'],
    ['0x111827', '0x2563eb'],
    ['0x2e1065', '0xec4899'],
  ],
  zack: [
    ['0x000000', '0x7f1d1d'],
    ['0x0a0a0a', '0x1e3a8a'],
    ['0x050505', '0x3f3f46'],
    ['0x0b0b0b', '0x78350f'],
    ['0x000000', '0x4c1d95'],
  ],
  roblox: [
    ['0x1e1b4b', '0x22c55e'],
    ['0x0c4a6e', '0xf59e0b'],
    ['0x3b0764', '0xf43f5e'],
    ['0x052e16', '0x38bdf8'],
    ['0x1e293b', '0xa855f7'],
  ],
};

const PROMPTS = {
  town:
    'You write "In this town" vertical story shorts with captions. Reply with JSON only.\nIdea: ' + current.idea + '\n\n' +
    'Write a 55-60 second narration: 12-16 short caption lines, max 12 words each, about 145-160 words total.\n' +
    'One town, one strange rule, one kid who breaks it. Hook in the first line. Emotional twist near the end.\n' +
    'The last line loops back to the first. Simple words a 10 year old understands.\n',
  zack:
    'You write dark-fact vertical shorts in the style of Zack D. Films (original writing, not copied). Reply with JSON only.\nIdea: ' +
    current.idea +
    '\n\n' +
    'Write a 55-60 second narration: 12-16 short caption lines, max 12 words each, about 145-160 words total.\n' +
    'Start with a direct question or "This is what happens when..." hook. Then 3-4 facts that get more dangerous.\n' +
    'End with a dark twist. Do not give medical advice. Do not invent fake numbers. Simple words.\n',
  roblox:
    'You write Roblox-style vertical story shorts with captions. Reply with JSON only.\nIdea: ' + current.idea + '\n\n' +
    'Write a 55-60 second narration: 12-16 short caption lines, max 12 words each, about 145-160 words total.\n' +
    'Second person ("you join a server..."). Hook in the first line. A strange rule, a mistake, a twist.\n' +
    'The last line loops back to the first. Simple words. Do not claim it is a real game.\n',
};

const DEMO = {
  town: [
    'In this town, nobody may be outside after the bell rings.',
    'Not even the adults. Not even for one minute.',
    'But tonight, a dog is lost past the fence line.',
    'And the kid who lives next door hears it whine.',
    'He waits for the bell. Then he runs the other way.',
    'The streets are empty. Every window is dark.',
    'He finds the dog under the old clock tower.',
    'The bell rings again. Twice. Something is wrong.',
    'Nobody has ever heard it ring twice.',
    'The doors open. One by one. All down the street.',
    'The whole town walks out into the night.',
    'They broke the rule too. To look for him.',
    'His mother reaches him first. She does not say a word.',
    'She just holds him. And the dog. And the bell stops.',
    'Now the rule is different. When the bell rings, everyone comes out.',
    'Because nobody should be alone out there.',
  ],
  zack: [
    'What happens to your body at the bottom of the ocean?',
    'First, the light disappears completely.',
    'Below one thousand meters, nothing can see.',
    'Now the cold hits. Around four degrees Celsius.',
    'Your body loses heat faster in water than in air.',
    'Your hands stop working first. Then your legs.',
    'Next comes the pressure. One hundred times normal at ten thousand meters.',
    'Your lungs squeeze. Your ribs bend.',
    'But the worst part is the sound.',
    'Pressure crushes the air in your suit like a tin can.',
    'Now here is the dark twist.',
    'Most of the deep sea is still unmapped.',
    'Something could be swimming just below the light.',
    'And we would never know.',
    'So the question is not how deep the ocean goes.',
    'It is what is down there waiting.',
  ],
  roblox: [
    'You join a Roblox obby. Nobody is in the server.',
    'The last door says: do not stop moving.',
    'So you run. For ten minutes. Nothing changes.',
    'Then you stop. Just for a second.',
    'The door opens. Something is standing behind it.',
    'It looks like a player. Same avatar. Same hat.',
    'But it does not walk. It slides.',
    'You click the next room. The door locks.',
    'The chat box fills with your name. Over and over.',
    'You leave the game. The server was never closed.',
    'You open it again. Your avatar is still standing there.',
    'Facing the door. Waiting for the next player.',
    'You turn off the computer.',
    'But the game is still running.',
    'Your friend joins the same obby tomorrow.',
    'He reads the sign on the door. Do not stop moving.',
  ],
};

let data;
if (dry || !llmConfigured()) {
  if (!dry) throw new Error('LLM_API_KEY is not set. Use --dry-run to test.');
  const pal = PALETTES[style];
  const lines = DEMO[style];
  data = {
    idea: current.idea,
    style,
    title:
      style === 'town'
        ? 'The Town Where the Bell Means Stay Inside'
        : style === 'zack'
          ? 'What Happens to Your Body at the Bottom of the Ocean'
          : 'The Roblox Obby Where You Must Never Stop Moving',
    description:
      (style === 'town'
        ? 'In this town nobody is allowed outside after the bell. One kid breaks the rule to find his lost dog.'
        : style === 'zack'
          ? 'What really happens to your body at the bottom of the ocean?'
          : 'You join an empty Roblox obby. One rule: never stop moving.') +
      '\n\n#shorts #story #inthisworld',
    hashtags: ['#shorts', '#story', '#inthisworld'],
    thumbnailText: style === 'zack' ? 'BOTTOM OF THE OCEAN' : 'NEVER STOP',
    scenes: lines.map((text, i) => ({ text, color: pal[i % pal.length] })),
  };
} else {
  const out = await askJson(
    'You write vertical video shorts with captions. Always reply with JSON only.',
    PROMPTS[style] +
      'Also write a title (max 90 chars), a description (2 short lines plus 3 hashtags, one must be #shorts), ' +
      'and 2-4 thumbnail words. No clickbait, no fake claims, no copied text.\n' +
      'Reply as {"title":"...","description":"...","hashtags":["#..."],"thumbnailText":"...","scenes":[{"text":"..."}]}',
    {
      validate: (d) => {
        const scenes = Array.isArray(d.scenes) ? d.scenes.filter((s) => String(s?.text ?? '').trim()) : [];
        const count = scenes.map((s) => String(s.text)).join(' ').split(/\s+/).filter(Boolean).length;
        if (scenes.length < 8) return `only ${scenes.length} scenes`;
        if (count < 70) return `only ${count} words`;
        return null;
      },
    },
  );
  const pal = PALETTES[style];
  data = {
    idea: current.idea,
    style,
    title: String(out.title || `Short ${ep}`),
    description: String(out.description || ''),
    hashtags: Array.isArray(out.hashtags) ? out.hashtags.map(String) : ['#shorts'],
    thumbnailText: String(out.thumbnailText || ''),
    scenes: out.scenes
      .map((s, i) => ({ text: String(s.text ?? '').trim(), color: s.color || pal[i % pal.length] }))
      .filter((s) => s.text),
  };
}

const words = data.scenes.map((s) => s.text).join(' ').split(/\s+/).filter(Boolean).length;
const narration = data.scenes.map((s) => s.text).join(' ');
write(join(paths.scripts, `ep_${ep}.txt`), narration + '\n');
writeJson(join(paths.scripts, `ep_${ep}.json`), data);
write(
  join(paths.uploads, `ep_${ep}.md`),
  `# ep_${ep} (${style})\n\n**Title:** ${data.title}\n\n**Thumbnail text:** ${data.thumbnailText}\n\n` +
    `**Hashtags:** ${(data.hashtags || []).join(' ')}\n\n**Description:**\n\n${data.description}\n`,
);
console.log(`Wrote scripts/ep_${ep}.json (${style}, ${data.scenes.length} scenes, ~${words} words): ${data.title}`);
