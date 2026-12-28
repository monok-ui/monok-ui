import { describe, expect, it } from 'vitest';
import { resolveProgressLabel } from '@monok-ui/core';

describe('Wave 75: ProgressStatusBar', () => {
  it('suppresses aria-valuenow when indeterminate and clamps determinate bounds', () => {
    const ind = resolveProgressLabel({ indeterminate: true });
    expect(ind.role).toBe('progressbar');
    expect(ind.ariaValueNow).toBeUndefined();
    expect(ind.ariaValueText).toBeUndefined();

    const det = resolveProgressLabel({ value: 120, min: 0, max: 100 });
    expect(det.percent).toBe(100);
    expect(det.ariaValueNow).toBe(100);
    expect(det.ariaValueText).toBe('100%');
  });
});
