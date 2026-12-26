import { describe, expect, it, vi } from 'vitest';
import {
  createButtonGroupMachine,
  isValidHttpHeaderName,
  isValidHttpHeaderValue,
  matchesETagWeak,
  matchesIfNoneMatch,
  parseCacheControlMaxAge,
  parseContentDispositionFilename,
  parseETag,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ButtonGroup, HttpCacheBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkButtonGroup, MkHttpCacheBadge } from '@monok-ui/vue';

describe('Wave 70: ButtonGroup (WCAG 2.2) & RFC 9110 HTTP Header helpers', () => {
  it('ButtonGroup enforces >=24px target size, roving index, and disabled guard', () => {
    const onActiveIndexChange = vi.fn();
    const m = createButtonGroupMachine({ itemCount: 3, minTargetPx: 12, onActiveIndexChange });
    expect(m.getSnapshot().minTargetPx).toBe(24);
    expect(m.getSnapshot().role).toBe('group');
    m.send({ type: 'MOVE_NEXT' });
    expect(m.getSnapshot().activeIndex).toBe(1);
    m.send({ type: 'MOVE_LAST' });
    expect(m.getSnapshot().activeIndex).toBe(2);
    m.send({ type: 'MOVE_NEXT' });
    expect(m.getSnapshot().activeIndex).toBe(0);
    expect(onActiveIndexChange).toHaveBeenCalledTimes(3);

    m.replaceProps({ itemCount: 3, disabled: true });
    m.send({ type: 'FOCUS_ITEM', index: 2 });
    expect(m.getSnapshot().activeIndex).toBe(0);
  });

  it('HTTP Header helpers block CRLF injection and parse Cache-Control & Content-Disposition', () => {
    expect(isValidHttpHeaderName('X-Monok-Token')).toBe(true);
    expect(isValidHttpHeaderName('Bad Header')).toBe(false);
    expect(isValidHttpHeaderValue('ok\r\nX-Evil: 1')).toBe(false);
    expect(isValidHttpHeaderValue('application/json')).toBe(true);
    expect(parseCacheControlMaxAge('public, max-age=300')).toBe(300);
    expect(parseCacheControlMaxAge('private, no-store, max-age=60')).toBeNull();
    expect(parseCacheControlMaxAge('max-age=-5')).toBeNull();
    expect(parseContentDispositionFilename('attachment; filename="../../secret.csv"')).toBe('secret.csv');
    expect(parseContentDispositionFilename("attachment; filename*=UTF-8''report%20Q4.pdf")).toBe('report Q4.pdf');
    expect(parseContentDispositionFilename('attachment; filename=".."')).toBeNull();
    // MUI-P-381 regression guards (reported by Helium Wave 54 MUI-H-168)
    expect(parseContentDispositionFilename('attachment; filename*=UTF-8\'\'; filename="fallback.pdf"')).toBeNull();
    expect(parseContentDispositionFilename("attachment; filename*=UTF-8''a%0d%0ab.txt")).toBeNull();
    expect(parseContentDispositionFilename("attachment; filename*=UTF-8''bad%00name.txt")).toBeNull();
    expect(parseContentDispositionFilename("attachment; filename*=UTF-8''%ZZ.txt")).toBeNull();
  });

  it('renders SSR-safe React and Vue markup for ButtonGroup and HttpCacheBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(ButtonGroup, { 'aria-label': 'Bulk actions', itemCount: 2 }, React.createElement('button', null, 'Save')),
        React.createElement(HttpCacheBadge, { cacheControl: 'public, max-age=60' }),
      ),
    );
    expect(reactHtml).toContain('role="group"');
    expect(reactHtml).toContain('aria-label="Bulk actions"');
    expect(reactHtml).toContain('Cache 60s');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkButtonGroup, { ariaLabel: 'Bulk actions', itemCount: 2 }, { default: () => h('button', 'Save') }),
            h(MkHttpCacheBadge, { cacheControl: 'no-store' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('role="group"');
    expect(vueHtml).toContain('No cache');
  });

  it('MUI-P-363: parses strong/weak RFC 9110 ETags and matches If-None-Match', () => {
    expect(parseETag('W/"abc"')).toEqual({ opaqueTag: 'abc', isWeak: true });
    expect(parseETag('"abc"')).toEqual({ opaqueTag: 'abc', isWeak: false });
    expect(parseETag('w/"abc"')).toBeNull();
    expect(matchesETagWeak('W/"v1"', '"v1"')).toBe(true);
    expect(matchesIfNoneMatch('"x", W/"v1"', '"v1"')).toBe(true);
    expect(matchesIfNoneMatch('*', '"v1"')).toBe(true);
    expect(matchesIfNoneMatch('"x", "y"', '"v1"')).toBe(false);
    // MUI-P-392 regression guards (reported by Helium Wave 55 MUI-H-174)
    expect(matchesIfNoneMatch('"a,b", "c"', '"a,b"')).toBe(true);
    expect(matchesIfNoneMatch('*', 'not-an-etag')).toBe(false);
    expect(parseETag('"a\u0100b"')).toBeNull();
    expect(parseContentDispositionFilename('attachment; x-filename="evil.txt"')).toBeNull();
  });
});
