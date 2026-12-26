import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { clampRatio, computeMeterStatus } from '@monok-ui/core';
import { QuotaRatioBar } from '@monok-ui/react';

describe('Wave 62: Ratio Clamp', () => {
  it('clamps finite-safe ratios and classifies WHATWG meter status bands', () => {
    expect(clampRatio({ value: 150, min: 0, max: 100 })).toEqual({ value: 100, ratio: 1, percent: 100 });
    expect(clampRatio({ value: Number.NaN, min: 10, max: 10 })).toEqual({ value: 10, ratio: 0, percent: 0 });
    expect(computeMeterStatus({ value: 20, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('optimum');
    expect(computeMeterStatus({ value: 50, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('suboptimum');
    expect(computeMeterStatus({ value: 90, min: 0, max: 100, low: 30, high: 80, optimum: 10 })).toBe('even-less-good');
    expect(computeMeterStatus({ value: 50, min: 0, max: 100, low: 30, high: 80, optimum: 50 })).toBe('optimum');
  });

  it('renders QuotaRatioBar cleanly during SSR', () => {
    const bar = renderToStaticMarkup(
      React.createElement(QuotaRatioBar, { label: 'Storage', value: 92, low: 30, high: 80, optimum: 10 })
    );
    expect(bar).toContain('role="meter"');
    expect(bar).toContain('data-status="even-less-good"');
  });
});
