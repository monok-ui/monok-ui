import { describe, expect, it } from 'vitest';
import {
  isHstsPreloadEligible,
  parseHstsHeader,
  splitHighlightSegments,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HighlightText, HstsStatusBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkHighlightText, MkHstsStatusBadge } from '@monok-ui/vue';

describe('Wave 78: HighlightMatch & RFC 6797 HSTS policy auditor', () => {
  it('merges overlapping multi-term match ranges safely without RegExp injection', () => {
    expect(splitHighlightSegments('Monok UI toolkit', ['monok', 'ok UI'])).toEqual([
      { text: 'Monok UI', matched: true },
      { text: ' toolkit', matched: false },
    ]);
    expect(splitHighlightSegments('cat category', 'cat', { wholeWord: true })).toEqual([
      { text: 'cat', matched: true },
      { text: ' category', matched: false },
    ]);
    expect(splitHighlightSegments('price is $10.00 (USD)', '$10.00')).toEqual([
      { text: 'price is ', matched: false },
      { text: '$10.00', matched: true },
      { text: ' (USD)', matched: false },
    ]);
  });

  it('parses RFC 6797 HSTS headers and validates preload eligibility strictly', () => {
    expect(parseHstsHeader('max-age=31536000; includeSubDomains; preload')).toEqual({
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
      preloadEligible: true,
    });
    expect(isHstsPreloadEligible('max-age="63072000"; includeSubDomains; preload')).toBe(true);
    expect(isHstsPreloadEligible('max-age=3600; includeSubDomains; preload')).toBe(false);
    expect(parseHstsHeader('max-age=31536000; max-age=100')).toBeNull();
    expect(parseHstsHeader('max-age=31536000; includeSubDomains=true')).toBeNull();
    expect(parseHstsHeader('max-age=31536000\r\nX-Evil: 1')).toBeNull();
    expect(parseHstsHeader('max-age=31536000; ext="a;includeSubDomains"')?.includeSubDomains).toBe(false);
    expect(parseHstsHeader('max-age=31536000; bad token')).toBeNull();
    expect(parseHstsHeader('max-age=31536000;\tpreload')?.preload).toBe(true);
    expect(splitHighlightSegments('İ foo bar', 'bar')).toEqual([
      { text: 'İ foo ', matched: false },
      { text: 'bar', matched: true },
    ]);
  });

  it('renders SSR-safe React and Vue markup for HighlightText and HstsStatusBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(HighlightText, { text: 'Zero-DOM UI', query: 'dom' }),
        React.createElement(HstsStatusBadge, { header: 'max-age=31536000; includeSubDomains; preload' }),
      ),
    );
    expect(reactHtml).toContain('<mark data-scope="highlight-match" data-part="mark">DOM</mark>');
    expect(reactHtml).toContain('data-status="preload"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkHighlightText, { text: 'Zero-DOM UI', query: 'zero' }),
            h(MkHstsStatusBadge, { header: 'max-age=100' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('<mark data-scope="highlight-match" data-part="mark">Zero</mark>');
    expect(vueHtml).toContain('data-status="active"');
  });
});
