// Step 2: write the narration, the scene list (caption line + picture) and
// the YouTube metadata for the chosen style (town | zack | roblox).
// town and roblox: 90-110 s "one strange rule" story with a fixed cast,
// one picture per two lines. zack: 38-48 s dark fact, one picture per line.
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
const longForm = style !== 'zack';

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

const SHAPE = longForm
  ? 'Write a 90-110 second story narration: 20-24 short caption lines, max 10 words each, about 200-250 words total.\n' +
    'First write "cast": 2-3 characters, each with a fixed look in 10-14 words (age, hair, clothes, one detail). Example: "Mia: 10-year-old girl, red raincoat, black braids. Bram: 12-year-old boy, green cap, gray hoodie."\n' +
    'Every scene needs TWO fields:\n' +
    '- "text": the caption line, as spoken.\n' +
    '- "image": 12-22 words that describe ONE literal picture of that line: the main subject, the place, the action and the light. The picture must show what the line says. Name any character the same way as in "cast" (example: "Mia in her red raincoat").\n' +
    'Give a picture on the first line and then on about every second line; for the other lines set "image" to "" so the same picture is shown closer.\n' +
    'Keep every picture safe and family friendly: no gore, no blood, no nudity, no scary faces, and no text, letters or words inside the picture.\n'
  : 'Write a 38-48 second narration: 10-13 short caption lines, max 10 words each, about 90-115 words total.\n' +
    'Every scene needs TWO fields:\n' +
    '- "text": the caption line, as spoken.\n' +
    '- "image": 12-22 words that describe ONE literal picture of that line: the main subject, the place, the action and the light. The picture must show what the line says.\n' +
    'Keep every picture safe and family friendly: no gore, no blood, no nudity, no scary faces, and no text, letters or words inside the picture.\n';

const PROMPTS = {
  town: {
    long: true,
    text:
      'You write "In this town" vertical story shorts with captions and storyboard pictures. Reply with JSON only.\nIdea: ' +
      current.idea +
      '\n\n' +
      SHAPE +
      'Tell it in first person, past tense, as one kid. One town, one strange rule, one kid who breaks it. Hook in the first line.\n' +
      'Add small concrete details ("the bell rang twice"). Short sentences, one idea per line, simple words a 10 year old understands.\n' +
      'A "But" turn near the middle. The ending uses the rule in a way nobody expects, and the last line loops back to the first.\n',
  },
  zack: {
    long: false,
    text:
      'You write dark-fact vertical shorts in the style of Zack D. Films (original writing, not copied). Reply with JSON only.\nIdea: ' +
      current.idea +
      '\n\n' +
      SHAPE +
      'Start with a direct scene or "This is what happens when..." hook, with the subject in the first sentence.\n' +
      'Then 3-4 facts that get bigger or stranger, each one step further. Use a "But" turn near the middle.\n' +
      'End with a dark twist. Do not give medical advice. Do not invent fake numbers. Simple words.\n',
  },
  roblox: {
    long: true,
    text:
      'You write Roblox-style vertical story shorts with captions and storyboard pictures. Reply with JSON only.\nIdea: ' +
      current.idea +
      '\n\n' +
      SHAPE +
      'Second person ("you join a server..."). Hook in the first line. A strange rule, a mistake, a twist.\n' +
      'Add small concrete details (a chat message, a sign, a door). Short sentences, one idea per line, simple words.\n' +
      'The last line loops back to the first. Do not claim it is a real game.\n',
  },
};

const DEMO = {
  town: [
    ['In this town, nobody may be outside after the bell rings.', 'a quiet empty town street at dusk, a tall clock tower with one glowing bell'],
    ['Not even the adults. Not even for one minute.', ''],
    ['But tonight, a dog is lost past the fence line.', 'a small brown dog standing alone at a wooden fence in blue evening fog'],
    ['And the kid who lives next door hears it whine.', ''],
    ['He waits for the bell. Then he runs the other way.', 'a boy in a jacket running down a foggy street away from a clock tower'],
    ['The streets are empty. Every window is dark.', ''],
    ['He finds the dog under the old clock tower.', 'a boy kneeling beside a small dog under a tall stone clock tower'],
    ['The bell rings again. Twice. Something is wrong.', ''],
    ['Nobody has ever heard it ring twice.', 'the town clock face glowing at midnight, hands frozen on twelve'],
    ['The doors open. One by one. All down the street.', ''],
    ['The whole town walks out into the night.', 'many townspeople in coats walking calmly down a foggy street at night'],
    ['They broke the rule too. To look for him.', ''],
    ['His mother reaches him first. She does not say a word.', 'a mother in a coat kneeling in front of a boy on a foggy street, warm light'],
    ['She just holds him. And the dog. And the bell stops.', ''],
    ['Now the rule is different.', 'the town clock tower at dawn with soft golden light over the roofs'],
    ['When the bell rings, everyone comes out.', ''],
    ['Because nobody should be alone out there.', 'a small town street at sunset, open doors, people standing together on porches'],
  ],
  zack: [
    ['What happens to your body at the bottom of the ocean?', 'a deep ocean trench with faint blue light far above, tiny diver silhouette'],
    ['First, the light disappears completely.', 'underwater view fading into total darkness, a diver hand reaching into black water'],
    ['Below one thousand meters, nothing can see.', 'a dark deep sea floor with strange glowing small fish'],
    ['Now the cold hits. Around four degrees Celsius.', 'close view of a diver glove covered in frost, icy blue water around it'],
    ['Your body loses heat faster in water than in air.', 'a swimmer in cold water with visible breath and shivering shoulders'],
    ['Your hands stop working first. Then your legs.', 'close-up of a trembling hand in cold water, blue light'],
    ['Next comes the pressure. One hundred times normal.', 'a metal diving suit bending under pressure, cracks of light around it'],
    ['Your lungs squeeze. Your ribs bend.', 'a medical style 3D render of a human rib cage under pressure, blue light'],
    ['But the worst part is the sound.', 'a diver face in a helmet lit dimly, one eye wide, dark water behind'],
    ['Pressure crushes the air in your suit like a tin can.', 'a crushed metal container deep underwater with bubbles rising'],
    ['Now here is the dark twist.', 'a dark underwater canyon, only the edge lit by a single beam'],
    ['Something could be swimming just below the light.', 'a huge shadow of an unknown creature passing deep under a beam of light'],
    ['It is what is down there waiting.', 'a lone submarine light pointing into the black ocean depth'],
  ],
  roblox: [
    ['You join a Roblox obby. Nobody is in the server.', 'blocky toy game avatar standing alone in an empty colorful game lobby'],
    ['The last door says: do not stop moving.', ''],
    ['So you run. For ten minutes. Nothing changes.', 'blocky avatar running down a long glowing game corridor'],
    ['Then you stop. Just for a second.', ''],
    ['The door opens. Something is standing behind it.', 'a dark open doorway in a game world with one figure standing in the shadow'],
    ['It looks like a player. Same avatar. Same hat.', ''],
    ['But it does not walk. It slides.', 'blocky avatar sliding across a game floor without moving its legs'],
    ['The chat box fills with your name. Over and over.', 'a game chat panel on screen filled with the same name repeated, dim room'],
    ['You leave the game. The server was never closed.', ''],
    ['You open it again. Your avatar is still standing there.', 'the game screen showing your blocky avatar alone in the same lobby'],
    ['Facing the door. Waiting for the next player.', 'a blocky avatar facing a closed game door from behind, cold blue light'],
    ['He reads the sign on the door. Do not stop moving.', ''],
  ],
};

function demoScenes(style) {
  const pal = PALETTES[style];
  return DEMO[style].map(([text, image], i) => ({ text, image, color: pal[i % pal.length] }));
}

let data;
if (dry || !llmConfigured()) {
  if (!dry) throw new Error('LLM_API_KEY is not set. Use --dry-run to test.');
  data = {
    idea: current.idea,
    style,
    title:
      (style === 'town'
        ? 'The Town Where the Bell Means Stay Inside'
        : style === 'zack'
          ? 'What Happens to Your Body at the Bottom of the Ocean'
          : 'The Roblox Obby Where You Must Never Stop Moving') + ' 🔔',
    description:
      (style === 'town'
        ? 'In this town nobody is allowed outside after the bell. One kid breaks the rule to find his lost dog.'
        : style === 'zack'
          ? 'What really happens to your body at the bottom of the ocean?'
          : 'You join an empty Roblox obby. One rule: never stop moving.') +
      '\n\n#shorts #story #inthisworld',
    hashtags: ['#shorts', '#story', '#inthisworld'],
    thumbnailText: style === 'zack' ? 'BOTTOM OF THE OCEAN' : 'NEVER STOP',
    cast:
      style === 'zack'
        ? ''
        : 'The kid: 10-year-old boy, brown hair, dark jacket. The mother: woman in a long gray coat. The dog: small brown terrier.',
    scenes: demoScenes(style),
  };
} else {
  const out = await askJson(
    'You write vertical video shorts with captions and storyboard pictures. Always reply with JSON only.',
    PROMPTS[style].text +
      'Also write a title (max 85 chars, exactly one emoji at the end), a description (2 short lines plus 3 hashtags, one must be #shorts), ' +
      'and 2-4 thumbnail words. No clickbait, no fake claims, no copied text.\n' +
      'Reply as {"title":"...","description":"...","hashtags":["#..."],"thumbnailText":"...","cast":"...","scenes":[{"text":"...","image":"..."}]}',
    {
      validate: (d) => {
        const scenes = Array.isArray(d.scenes) ? d.scenes.filter((s) => String(s?.text ?? '').trim()) : [];
        const count = scenes.map((s) => String(s.text)).join(' ').split(/\s+/).filter(Boolean).length;
        const pictures = scenes.filter((s) => String(s.image ?? '').trim()).length;
        if (longForm) {
          if (scenes.length < 14) return `only ${scenes.length} scenes`;
          if (count < 150) return `only ${count} words`;
          if (pictures < 6) return `only ${pictures} pictures`;
        } else {
          if (scenes.length < 8) return `only ${scenes.length} scenes`;
          if (count < 70) return `only ${count} words`;
        }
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
    cast: String(out.cast || ''),
    scenes: out.scenes
      .map((s, i) => ({
        text: String(s.text ?? '').trim(),
        image: String(s.image ?? '').trim(),
        color: s.color || pal[i % pal.length],
      }))
      .filter((s) => s.text),
  };
  if (!longForm) for (const s of data.scenes) if (!s.image) s.image = s.text;
}

const words = data.scenes.map((s) => s.text).join(' ').split(/\s+/).filter(Boolean).length;
const pictures = data.scenes.filter((s) => s.image).length;
const narration = data.scenes.map((s) => s.text).join(' ');
write(join(paths.scripts, `ep_${ep}.txt`), narration + '\n');
writeJson(join(paths.scripts, `ep_${ep}.json`), data);
write(
  join(paths.uploads, `ep_${ep}.md`),
  `# ep_${ep} (${style})\n\n**Title:** ${data.title}\n\n**Thumbnail text:** ${data.thumbnailText}\n\n` +
    `**Hashtags:** ${(data.hashtags || []).join(' ')}\n\n**Description:**\n\n${data.description}\n`,
);
console.log(
  `Wrote scripts/ep_${ep}.json (${style}, ${data.scenes.length} scenes, ${pictures} pictures, ~${words} words): ${data.title}`,
);
