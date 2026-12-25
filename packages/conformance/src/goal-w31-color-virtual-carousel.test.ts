import { describe, expect, it } from 'vitest';
import {
  clampBubblePoint,
  computeVirtualWindow,
  contrastRatioHex,
  createCarouselMachine,
  createCountdownMachine,
  createFileUploadMachine,
  formatCountdownMs,
  formatHexColor,
  relativeLuminance,
} from '@monok-ui/core';

describe('Wave 31: color WCAG 2.1 threshold & finite guards in virtual-list/carousel', () => {
  it('uses WCAG 2.1 0.04045 sRGB threshold and guards formatHexColor against NaN', () => {
    expect(formatHexColor({ r: Number.NaN, g: 300, b: -5 })).toBe('#00FF00');
    // Channel 10/255 = 0.039215... <= 0.04045 (linear branch: s / 12.92)
    const lum10 = relativeLuminance({ r: 10, g: 10, b: 10 });
    expect(lum10).toBeCloseTo(10 / 255 / 12.92, 6);
    expect(contrastRatioHex('#0062D6', '#FFFFFF')).toBeGreaterThanOrEqual(5.6);
  });

  it('guards computeVirtualWindow against NaN/Infinity inputs', () => {
    expect(
      computeVirtualWindow({
        totalCount: Number.NaN,
        itemHeight: Number.NaN,
        viewportHeight: Number.NaN,
        scrollTop: Number.NaN,
        overscan: Number.NaN,
      })
    ).toEqual({ startIndex: 0, endIndex: 0, offsetTop: 0, totalHeight: 0, visibleCount: 0 });

    const normal = computeVirtualWindow({
      totalCount: 100,
      itemHeight: 40,
      viewportHeight: 200,
      scrollTop: Number.NaN,
    });
    expect(normal.startIndex).toBe(0);
    expect(normal.totalHeight).toBe(4000);
  });

  it('guards carousel count and index against NaN', () => {
    const c = createCarouselMachine({ count: 3, defaultIndex: Number.NaN, loop: true });
    expect(c.getSnapshot().index).toBe(0);
    c.send({ type: 'GO_TO', index: Number.NaN });
    expect(c.getSnapshot().index).toBe(0);
    c.send({ type: 'PREV' });
    expect(c.getSnapshot().index).toBe(2);
    c.destroy();
  });

  it('guards countdown durationMs and TICK elapsedMs against NaN', () => {
    expect(formatCountdownMs(Number.NaN).formatted).toBe('00:00:00');
    const cd = createCountdownMachine({ durationMs: 5_000, autoStart: true });
    cd.send({ type: 'TICK', elapsedMs: Number.NaN });
    expect(cd.getSnapshot().remainingMs).toBe(5_000);
    cd.send({ type: 'RESET', durationMs: Number.NaN });
    expect(cd.getSnapshot().remainingMs).toBe(0);
    expect(cd.getSnapshot().completed).toBe(true);
    cd.destroy();
  });

  it('guards floating-bubble NaN coordinates and file-upload NaN size / duplicate ids', () => {
    expect(
      clampBubblePoint({ x: Number.NaN, y: Number.POSITIVE_INFINITY }, { width: 390, height: 844, bubbleSize: 56 })
    ).toEqual({ x: 16, y: 16 });

    const rejected: Array<{ name: string; reason: string }> = [];
    const fu = createFileUploadMachine({
      maxSizeBytes: 1024,
      onReject: (r) => rejected.push(...r),
    });
    fu.send({
      type: 'ADD_FILES',
      files: [
        { id: 'f1', name: 'ok.txt', size: 100, type: 'text/plain' },
        { id: 'f1', name: 'dup.txt', size: 100, type: 'text/plain' },
        { id: 'f2', name: 'nan.txt', size: Number.NaN, type: 'text/plain' },
        { id: 'f3', name: 'neg.txt', size: -10, type: 'text/plain' },
      ],
    });
    expect(fu.getSnapshot().files.map((f) => f.id)).toEqual(['f1']);
    expect(rejected).toEqual([
      { name: 'nan.txt', reason: 'size' },
      { name: 'neg.txt', reason: 'size' },
    ]);
    fu.destroy();
  });
});
