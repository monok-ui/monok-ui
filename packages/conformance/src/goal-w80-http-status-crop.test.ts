import { describe, expect, it } from 'vitest';
import { computeCoverCrop, formatObjectPosition } from '@monok-ui/core';

describe('Wave 80: AspectCrop', () => {
  it('computes safe clamped focal crop rectangles with zero NaN', () => {
    expect(formatObjectPosition({ x: 2, y: -1 })).toBe('100% 0%');
    expect(computeCoverCrop(1600, 900, 1, { x: 0.5, y: 0.5 })).toEqual({
      x: 350,
      y: 0,
      width: 900,
      height: 900,
      objectPosition: '50% 50%',
    });
    expect(computeCoverCrop(0, 900, 1)).toBeNull();
  });
});
