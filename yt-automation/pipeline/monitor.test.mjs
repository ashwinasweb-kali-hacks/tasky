import { describe, expect, test } from 'bun:test';
import { assess, renderReport } from './monitor.mjs';

describe('assess', () => {
  test('not yet below tier 1', () => {
    const a = assess(120, 450);
    expect(a.status).toBe('NOT_YET');
    expect(a.next).toEqual({ tier: 'tier1', subsShort: 380, hoursShort: 2550 });
  });

  test('subs alone are not enough', () => {
    expect(assess(600, 2999).status).toBe('NOT_YET');
  });

  test('hours alone are not enough', () => {
    expect(assess(499, 5000).status).toBe('NOT_YET');
  });

  test('tier 1 at the line', () => {
    const a = assess(500, 3000);
    expect(a.status).toBe('READY_TIER1');
    expect(a.next).toEqual({ tier: 'tier2', subsShort: 500, hoursShort: 1000 });
  });

  test('tier 2 at the line', () => {
    const a = assess(1000, 4000);
    expect(a.status).toBe('READY_TIER2');
    expect(a.next).toBeNull();
  });

  test('report has the numbers and the manual note', () => {
    const text = renderReport({
      date: '2026-12-19',
      subs: 120,
      views: 9000,
      videos: 12,
      hours: 450,
      a: assess(120, 450),
    });
    expect(text).toContain('2026-12-19');
    expect(text).toContain('NOT_YET');
    expect(text).toContain('2550');
    expect(text).toContain('YouTube Studio > Earn');
  });
});
