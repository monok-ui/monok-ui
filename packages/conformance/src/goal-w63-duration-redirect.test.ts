import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatDurationMs } from '@monok-ui/core';
import { DurationBadge } from '@monok-ui/react';

describe('Wave 63: DurationBadge', () => {
  it('formats humanized millisecond durations with compact/verbose modes and finite guards', () => {
    expect(formatDurationMs(0)).toBe('0ms');
    expect(formatDurationMs(420)).toBe('420ms');
    expect(formatDurationMs(3_661_000)).toBe('1h 1m');
    expect(formatDurationMs(3_661_000, { maxUnits: 3 })).toBe('1h 1m 1s');
    expect(formatDurationMs(3_661_000, { compact: false })).toBe('1 hr 1 min');
    expect(formatDurationMs(Number.NaN)).toBe('0ms');
  });

  it('renders DurationBadge cleanly during SSR', () => {
    const badge = renderToStaticMarkup(React.createElement(DurationBadge, { ms: 65_000 }));
    expect(badge).toContain('1m 5s');
    expect(badge).toContain('65,000 ms');
  });
});
