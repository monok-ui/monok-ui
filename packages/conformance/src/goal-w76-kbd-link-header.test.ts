import { describe, expect, it } from 'vitest';
import {
  formatKbdChord,
  getPaginationLinks,
  parseLinkHeader,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { KbdHint, LinkRelBadge } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkKbdHint, MkLinkRelBadge } from '@monok-ui/vue';

describe('Wave 76: KbdHint platform keycaps & RFC 8288 Link header parser', () => {
  it('formats Mod chords differently for Apple vs Windows/Linux with accessible labels', () => {
    expect(formatKbdChord('Mod+Shift+k', 'mac')).toEqual({
      tokens: ['⌘', '⇧', 'K'],
      displayText: '⌘⇧K',
      ariaLabel: 'Command + Shift + K',
    });
    expect(formatKbdChord('Mod+Alt+k', 'win')).toEqual({
      tokens: ['Ctrl', 'Alt', 'K'],
      displayText: 'Ctrl+Alt+K',
      ariaLabel: 'Control + Alt + K',
    });
  });

  it('parses quote-aware RFC 8288 Link headers and blocks unsafe schemes', () => {
    const hdr = '<https://api.example.com/items?page=2>; rel="next"; title="Page 2, Next", <https://api.example.com/items?page=5>; rel="last"';
    expect(parseLinkHeader(hdr)).toEqual([
      { url: 'https://api.example.com/items?page=2', rel: 'next', title: 'Page 2, Next' },
      { url: 'https://api.example.com/items?page=5', rel: 'last', title: null },
    ]);
    expect(getPaginationLinks(hdr)).toEqual({
      next: 'https://api.example.com/items?page=2',
      prev: null,
      first: null,
      last: 'https://api.example.com/items?page=5',
    });
    expect(parseLinkHeader('<javascript:alert(1)>; rel="next"')).toEqual([]);
    expect(parseLinkHeader('<https://a.test>; rel="next"\r\nX-Evil: 1')).toEqual([]);
  });

  it('renders SSR-safe React and Vue markup for KbdHint and LinkRelBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(KbdHint, { chord: 'Mod+K', platform: 'mac' }),
        React.createElement(LinkRelBadge, { header: '<https://example.com?p=2>; rel="next"', rel: 'next' }),
      ),
    );
    expect(reactHtml).toContain('aria-label="Command + K"');
    expect(reactHtml).toContain('⌘K');
    expect(reactHtml).toContain('data-present="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkKbdHint, { chord: 'Mod+K', platform: 'win' }),
            h(MkLinkRelBadge, { header: '', rel: 'prev' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('Ctrl+K');
    expect(vueHtml).toContain('data-present="false"');
  });
});
