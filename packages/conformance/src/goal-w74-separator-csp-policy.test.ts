import { describe, expect, it } from 'vitest';
import { resolveSeparatorSemantics } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Separator } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkSeparator } from '@monok-ui/vue';

describe('Wave 74: Separator WAI-ARIA', () => {
  it('omits aria-orientation when decorative and emits semantic role=separator otherwise', () => {
    expect(resolveSeparatorSemantics()).toEqual({
      role: 'separator',
      orientation: 'horizontal',
      decorative: false,
      ariaOrientation: 'horizontal',
    });
    expect(resolveSeparatorSemantics({ orientation: 'vertical', decorative: true })).toEqual({
      role: 'none',
      orientation: 'vertical',
      decorative: true,
      ariaOrientation: undefined,
    });
  });

  it('renders SSR-safe React and Vue markup for Separator', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Separator, { orientation: 'vertical', decorative: false }),
        React.createElement(Separator, { decorative: true }),
      ),
    );
    expect(reactHtml).toContain('role="separator"');
    expect(reactHtml).toContain('aria-orientation="vertical"');
    expect(reactHtml).toContain('role="none"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkSeparator, { orientation: 'horizontal', decorative: false }),
      }),
    );
    expect(vueHtml).toContain('role="separator"');
  });
});
