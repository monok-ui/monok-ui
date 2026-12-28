import { describe, expect, it } from 'vitest';
import { computeProgressCircle } from '@monok-ui/core/progress-circle';

describe('Wave 35 core machines: DropZone & ProgressCircle (MUI-P-172)', () => {

  it('progress-circle computes determinate & indeterminate SVG ring geometry safely', () => {
    const det = computeProgressCircle({ value: 50, min: 0, max: 100, sizePx: 44, strokeWidthPx: 4 });
    expect(det.role).toBe('progressbar');
    expect(det.indeterminate).toBe(false);
    expect(det.percent).toBe(50);
    expect(det.radius).toBe(20);
    expect(Math.abs(det.strokeDashoffset - det.circumference / 2)).toBeLessThan(0.01);

    const ind = computeProgressCircle({ value: Number.NaN, sizePx: 40, strokeWidthPx: 4 });
    expect(ind.indeterminate).toBe(true);
    expect(ind.valueNow).toBeUndefined();
  });
});
