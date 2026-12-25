import { describe, expect, it } from 'vitest';
import { clampSplitRatio, stepSplitRatio } from '@monok-ui/core/splitter';
import { resolveDateRangePreset } from '@monok-ui/core/date-range';

describe('Wave 34 bug regressions: splitter & date-range (MUI-P-164)', () => {
  it('splitter guards NaN minRatio, maxRatio, and delta', () => {
    expect(Number.isFinite(clampSplitRatio(0.4, { minRatio: Number.NaN, maxRatio: Number.NaN }))).toBe(true);
    expect(clampSplitRatio(0.4, { minRatio: Number.NaN, maxRatio: Number.NaN })).toBe(0.4);
    expect(stepSplitRatio(0.62, Number.NaN)).toBe(0.62);
    expect(stepSplitRatio(0.62, Number.POSITIVE_INFINITY)).toBe(0.62);
  });

  it('date-range rejects impossible calendar dates instead of rolling over', () => {
    expect(resolveDateRangePreset('today', '2026-02-31')).toEqual({
      start: '2026-02-31',
      end: '2026-02-31',
    });
    expect(resolveDateRangePreset('last7d', '2026-04-31')).toEqual({
      start: '2026-04-31',
      end: '2026-04-31',
    });
    expect(resolveDateRangePreset('last7d', '2026-12-26')).toEqual({
      start: '2026-12-20',
      end: '2026-12-26',
    });
  });
});
