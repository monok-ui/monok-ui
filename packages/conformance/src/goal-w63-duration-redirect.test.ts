import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatDurationMs, isSafeRelativeRedirectPath, resolveSafeRedirect } from '@monok-ui/core';
import { DurationBadge, SafeRedirectLink } from '@monok-ui/react';

describe('Wave 63: DurationBadge, SafeRedirectLink, vue/web 150 & angular 90 (MUI-P-319 / MUI-P-320)', () => {
  it('formats humanized millisecond durations with compact/verbose modes and finite guards', () => {
    expect(formatDurationMs(0)).toBe('0ms');
    expect(formatDurationMs(420)).toBe('420ms');
    expect(formatDurationMs(3_661_000)).toBe('1h 1m');
    expect(formatDurationMs(3_661_000, { maxUnits: 3 })).toBe('1h 1m 1s');
    expect(formatDurationMs(3_661_000, { compact: false })).toBe('1 hr 1 min');
    expect(formatDurationMs(Number.NaN)).toBe('0ms');
  });

  it('blocks open redirects (protocol-relative, backslash, control chars, cross-origin)', () => {
    expect(isSafeRelativeRedirectPath('/settings/billing?tab=plans')).toBe(true);
    expect(isSafeRelativeRedirectPath('//evil.com/phish')).toBe(false);
    expect(isSafeRelativeRedirectPath('/\\evil.com')).toBe(false);
    expect(isSafeRelativeRedirectPath('/\t/evil.com')).toBe(false);
    expect(isSafeRelativeRedirectPath('https://evil.com')).toBe(false);
    expect(resolveSafeRedirect('//evil.com', '/dashboard')).toBe('/dashboard');
    expect(resolveSafeRedirect('/docs/intro', '/dashboard')).toBe('/docs/intro');
  });

  it('renders DurationBadge and SafeRedirectLink cleanly during SSR', () => {
    const badge = renderToStaticMarkup(React.createElement(DurationBadge, { ms: 65_000 }));
    expect(badge).toContain('1m 5s');
    expect(badge).toContain('65,000 ms');

    const link = renderToStaticMarkup(
      React.createElement(SafeRedirectLink, { to: '//evil.com', fallback: '/home' }, 'Go')
    );
    expect(link).toContain('href="/home"');
  });
});
