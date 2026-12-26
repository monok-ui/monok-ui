import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseRetryAfterMs, quotePosixArg, quotePowerShellArg, sanitizeShellToken } from '@monok-ui/core';
import { RetryAfterBanner, ShellSnippetBlock } from '@monok-ui/react';

describe('Wave 66: Retry-After (RFC 9110), Shell Quoting & 56 CSS (MUI-P-335 / MUI-P-336)', () => {
  it('parses RFC 9110 delta-seconds and HTTP-date values with clock-skew clamping', () => {
    expect(parseRetryAfterMs('120')).toBe(120_000);
    expect(parseRetryAfterMs('  0 ')).toBe(0);
    expect(parseRetryAfterMs('999999', { maxMs: 300_000 })).toBe(300_000);
    expect(parseRetryAfterMs('-5')).toBeNull();
    const now = Date.parse('2026-12-26T12:00:00Z');
    expect(parseRetryAfterMs('Sat, 26 Dec 2026 12:01:30 GMT', { nowEpochMs: now })).toBe(90_000);
    expect(parseRetryAfterMs('Sat, 26 Dec 2026 11:59:00 GMT', { nowEpochMs: now })).toBe(0);
  });

  it('quotes POSIX and PowerShell tokens safely while stripping control chars and normalizing smart quotes', () => {
    expect(sanitizeShellToken('“hi\u0007\nworld”')).toBe('"hiworld"');
    expect(quotePosixArg("It's ok")).toBe("'It'\\''s ok'");
    expect(quotePowerShellArg("It's ok")).toBe("'It''s ok'");
    expect(quotePosixArg('$(rm -rf /)')).toBe("'$(rm -rf /)'");
  });

  it('renders RetryAfterBanner and ShellSnippetBlock cleanly during SSR', () => {
    expect(renderToStaticMarkup(React.createElement(RetryAfterBanner, { headerValue: '90' }))).toContain('1m 30s');
    const ps = renderToStaticMarkup(
      React.createElement(ShellSnippetBlock, { command: 'curl.exe', arg: "It's", shell: 'powershell' })
    );
    expect(ps).toContain('data-shell="powershell"');
    expect(ps).toContain('&#x27;It&#x27;&#x27;s&#x27;');
  });
});
