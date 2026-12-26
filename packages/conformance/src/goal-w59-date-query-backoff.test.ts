import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  computeBackoffDelayMs,
  mergeSafeQuery,
  parseSafeQuery,
  stringifySafeQuery,
} from '@monok-ui/core';
import { QueryParamBadge, RetryCountdownPill } from '@monok-ui/react';

describe('Wave 59: Safe UrlQuery, RetryBackoff & Wave 59 Adapters (MUI-P-299 / MUI-P-300)', () => {
  it('parses, merges, and canonically stringifies queries while blocking prototype pollution', () => {
    const parsed = parseSafeQuery('?sort=name&__proto__=pollute&constructor=bad&q=monok');
    expect(Object.getPrototypeOf(parsed)).toBeNull();
    expect(parsed.sort).toBe('name');
    expect(parsed.q).toBe('monok');
    expect('__proto__' in parsed).toBe(false);
    expect('constructor' in parsed).toBe(false);

    const merged = mergeSafeQuery(parsed, { page: '2', q: '' });
    expect(stringifySafeQuery(merged)).toBe('?page=2&sort=name');
  });

  it('computes capped exponential backoff deterministically with injectable jitter', () => {
    expect(computeBackoffDelayMs({ attempt: 0, baseMs: 1000, maxMs: 10_000 })).toBe(1000);
    expect(computeBackoffDelayMs({ attempt: 2, baseMs: 1000, maxMs: 10_000 })).toBe(4000);
    expect(computeBackoffDelayMs({ attempt: 9, baseMs: 1000, maxMs: 10_000 })).toBe(10_000);
    expect(
      computeBackoffDelayMs({ attempt: 2, baseMs: 1000, maxMs: 10_000, jitterRatio: 0.5, jitterSample: 0 })
    ).toBe(2000);
    expect(
      computeBackoffDelayMs({ attempt: 2, baseMs: 1000, maxMs: 10_000, jitterRatio: 0.5, jitterSample: 1 })
    ).toBe(4000);
  });

  it('renders QueryParamBadge and RetryCountdownPill cleanly during SSR', () => {
    expect(
      renderToStaticMarkup(React.createElement(QueryParamBadge, { name: 'tier', value: 'verified' }))
    ).toContain('verified');
    expect(
      renderToStaticMarkup(React.createElement(RetryCountdownPill, { attempt: 1, baseMs: 1500 }))
    ).toContain('Retry in 3.0s');
  });
});
