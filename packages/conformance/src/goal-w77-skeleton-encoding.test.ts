import { describe, expect, it } from 'vitest';
import { resolveSkeletonA11y } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkeletonBlock } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkSkeletonBlock } from '@monok-ui/vue';

describe('Wave 77: SkeletonA11y', () => {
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

  it('renders SSR-safe React and Vue markup for SkeletonBlock', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(SkeletonBlock, { decorative: true }),
        React.createElement(SkeletonBlock, { decorative: false, label: 'Fetching' }),
      ),
    );
    expect(reactHtml).toContain('aria-hidden="true"');
    expect(reactHtml).toContain('role="status"');
    expect(reactHtml).toContain('aria-busy="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkSkeletonBlock, { decorative: true }),
      }),
    );
    expect(vueHtml).toContain('aria-hidden="true"');
  });
});
