// Caption chunks, scene timing and the ASS subtitle file for the renderer.
// Two or three words on screen at a time, timed by character weight.

export function chunkLine(text, maxWords = 3, maxChars = 16) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const chunks = [];
  let cur = [];
  for (const w of words) {
    if (cur.length && (cur.length >= maxWords || (cur.join(' ') + ' ' + w).length > maxChars)) {
      chunks.push(cur.join(' '));
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur.join(' '));
  return chunks;
}

// Split the audio length across the scenes by text length.
export function sceneDurations(scenes, totalSeconds) {
  const weights = scenes.map((s) => Math.max(3, String(s?.text ?? '').length));
  const sum = weights.reduce((x, y) => x + y, 0) || 1;
  return weights.map((w) => (totalSeconds * w) / sum);
}

function assTime(t) {
  const cs = Math.max(0, Math.round(t * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
}

function assText(text) {
  return String(text)
    .toUpperCase()
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/[\r\n]+/g, ' ');
}

export function buildAss(scenes, durs, opts = {}) {
  const font = opts.font || 'Anton';
  const fontSize = opts.fontSize || 104;
  const y = opts.y || 1380;
  const lines = [];
  let t = 0;
  scenes.forEach((scene, i) => {
    const dur = durs[i];
    const chunks = chunkLine(scene.text);
    const weights = chunks.map((c) => Math.max(2, c.length));
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    let at = t;
    chunks.forEach((c, k) => {
      const end = k === chunks.length - 1 ? t + dur : at + (dur * weights[k]) / sum;
      lines.push(`Dialogue: 0,${assTime(at)},${assTime(end)},Caption,,0,0,0,,{\\an5\\pos(540,${y})}${assText(c)}`);
      at = end;
    });
    t += dur;
  });
  return [
    '[Script Info]',
    'ScriptType: v4.00+',
    'PlayResX: 1080',
    'PlayResY: 1920',
    'WrapStyle: 2',
    'ScaledBorderAndShadow: yes',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Caption,${font},${fontSize},&H00FFFFFF,&H00FFFFFF,&H00000000,&H99000000,-1,0,0,0,100,100,1,0,1,9,4,5,40,40,40,1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
    ...lines,
    '',
  ].join('\n');
}

// One image prompt per scene: style look + the line's own picture + safety words.
export const STYLE_LOOK = {
  town: 'cinematic storybook 3D render of a small American town, moody teal and amber light',
  zack: 'hyper-realistic cinematic 3D render, dramatic lighting, high detail, shallow depth of field',
  roblox: 'blocky toy game avatar style 3D render, colorful game scene, cinematic lighting',
};

export function imagePrompt(style, scene, castNotes = '') {
  const look = STYLE_LOOK[style] || STYLE_LOOK.town;
  const what = String(scene.image || scene.text || '').trim();
  const cast = castNotes
    ? ` Characters: ${castNotes} Keep every character's face, hair and clothes the same in every picture.`
    : '';
  return `${look}. ${what}.${cast} Vertical composition, main subject in the center, no text, no words, no watermark, no logo, family friendly`;
}

export function safeImagePrompt(style) {
  const look = STYLE_LOOK[style] || STYLE_LOOK.town;
  return `${look}. Empty street at dusk, fog, one warm light in the distance. Vertical composition, main subject in the center, no text, no words, no watermark, no logo, family friendly`;
}
