import { describe, expect, it } from 'vitest';
import { splitHighlightSegments } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HighlightText } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkHighlightText } from '@monok-ui/vue';

describe('Wave 78: HighlightMatch', () => {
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
    expect(splitHighlightSegments('İ foo bar', 'bar')).toEqual([
      { text: 'İ foo ', matched: false },
      { text: 'bar', matched: true },
    ]);
  });

  it('renders SSR-safe React and Vue markup for HighlightText', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(HighlightText, { text: 'Zero-DOM UI', query: 'dom' }),
    );
    expect(reactHtml).toContain('<mark data-scope="highlight-match" data-part="mark">DOM</mark>');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkHighlightText, { text: 'Zero-DOM UI', query: 'zero' }),
      }),
    );
    expect(vueHtml).toContain('<mark data-scope="highlight-match" data-part="mark">Zero</mark>');
  });
});
