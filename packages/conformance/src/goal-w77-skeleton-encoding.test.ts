import { describe, expect, it } from 'vitest';
import {
  negotiateContentEncoding,
  resolveSkeletonA11y,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { EncodingBadge, SkeletonBlock } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkEncodingBadge, MkSkeletonBlock } from '@monok-ui/vue';

describe('Wave 77: SkeletonA11y & RFC 9110 Accept-Encoding negotiator', () => {
  it('hides decorative skeletons and marks semantic loading regions busy', () => {
    expect(resolveSkeletonA11y()).toEqual({
      role: undefined,
      ariaBusy: undefined,
      ariaHidden: 'true',
      ariaLabel: undefined,
      decorative: true,
    });
    expect(resolveSkeletonA11y({ decorative: false, label: 'Loading rows' })).toEqual({
      role: 'status',
      ariaBusy: 'true',
      ariaHidden: undefined,
      ariaLabel: 'Loading rows',
      decorative: false,
    });
  });

  it('negotiates Accept-Encoding q-values, exclusions, and CRLF rejection', () => {
    expect(negotiateContentEncoding('gzip;q=0.8, br;q=1.0', ['gzip', 'br', 'identity'])).toBe('br');
    expect(negotiateContentEncoding('br;q=0, gzip;q=0.5', ['br', 'gzip', 'identity'])).toBe('gzip');
    expect(negotiateContentEncoding('*;q=0', ['br', 'gzip', 'identity'])).toBeNull();
    expect(negotiateContentEncoding('', ['br', 'gzip', 'identity'])).toBe('identity');
    expect(negotiateContentEncoding('identity;q=0;q=0', ['br', 'gzip', 'identity'])).toBeNull();
    expect(negotiateContentEncoding('br\r\nX-Evil: 1', ['br', 'identity'])).toBeNull();
  });

  it('renders SSR-safe React and Vue markup for SkeletonBlock and EncodingBadge', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(SkeletonBlock, { decorative: true }),
        React.createElement(SkeletonBlock, { decorative: false, label: 'Fetching' }),
        React.createElement(EncodingBadge, { acceptEncoding: 'br, gzip;q=0.8' }),
      ),
    );
    expect(reactHtml).toContain('aria-hidden="true"');
    expect(reactHtml).toContain('role="status"');
    expect(reactHtml).toContain('aria-busy="true"');
    expect(reactHtml).toContain('data-encoding="br"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkSkeletonBlock, { decorative: true }),
            h(MkEncodingBadge, { acceptEncoding: '*;q=0' }),
          ]),
      }),
    );
    expect(vueHtml).toContain('aria-hidden="true"');
    expect(vueHtml).toContain('406 Not Acceptable');
  });
});
