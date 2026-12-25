import { describe, expect, test } from 'bun:test';
import { buildAss, chunkLine, imagePrompt, sceneDurations } from './captions.mjs';

describe('captions', () => {
  test('chunkLine splits a line into 1-3 word chunks', () => {
    expect(chunkLine('This is what happens when you shower every single day')).toEqual([
      'This is what',
      'happens when you',
      'shower every',
      'single day',
    ]);
    expect(chunkLine('Run.')).toEqual(['Run.']);
    expect(chunkLine('')).toEqual([]);
  });

  test('chunkLine never makes a chunk longer than 16 chars (one word lines stay whole)', () => {
    const chunks = chunkLine('The extraordinary clockwork machine started moving');
    for (const c of chunks) {
      expect(c.split(' ').length <= 3).toBe(true);
      expect(c.length <= 16 || c.split(' ').length === 1).toBe(true);
    }
  });

  test('sceneDurations splits the audio by text length', () => {
    const d = sceneDurations([{ text: 'aaaa' }, { text: 'bbbbbbbb' }], 12);
    expect(d[0]).toBeCloseTo(4, 5);
    expect(d[1]).toBeCloseTo(8, 5);
  });

  test('buildAss writes one dialogue per chunk, in order, from 0 to the end', () => {
    const scenes = [{ text: 'In this town, nobody goes out.' }, { text: 'The bell rings twice.' }];
    const durs = [2, 2];
    const ass = buildAss(scenes, durs, { font: 'Anton' });
    const dialogues = ass.split('\n').filter((l) => l.startsWith('Dialogue:'));
    expect(dialogues.length).toBe(4);
    expect(dialogues[0]).toContain('0:00:00.00,');
    expect(dialogues[0]).toContain('IN THIS TOWN,');
    expect(dialogues[0]).toContain('{\\an5\\pos(540,1380)}');
    expect(dialogues[1]).toContain('NOBODY GOES OUT.');
    expect(dialogues[2]).toContain('THE BELL RINGS');
    expect(dialogues[2]).toMatch(/0:00:02\.00,0:00:03\.\d\d,Caption/);
    expect(dialogues[3]).toContain('TWICE.');
    expect(dialogues[3]).toMatch(/,0:00:04\.00,Caption/);
    expect(ass).toContain('Style: Caption,Anton,104,');
  });

  test('buildAss removes braces from scene text', () => {
    const ass = buildAss([{ text: 'say {hi} now' }], [1]);
    const line = ass.split('\n').find((l) => l.startsWith('Dialogue:'));
    expect(line).not.toContain('{HI}');
    expect(line).toContain('SAY (HI) NOW');
  });

  test('imagePrompt uses the style look, the scene image and safety words', () => {
    const p = imagePrompt('zack', { text: 'line', image: 'a mailbox in the rain' });
    expect(p).toContain('hyper-realistic');
    expect(p).toContain('a mailbox in the rain');
    expect(p).toContain('no text');
    expect(imagePrompt('town', { text: 'a kid runs home' })).toContain('a kid runs home');
  });
});
