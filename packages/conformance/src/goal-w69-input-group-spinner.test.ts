import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Spinner } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkSpinner } from '@monok-ui/vue';

describe('Wave 69: Spinner SSR', () => {
  it('renders SSR-safe React and Vue markup for Spinner', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(Spinner, { label: 'Loading data' }),
    );
    expect(reactHtml).toContain('role="status"');
    expect(reactHtml).toContain('Loading data');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h('div', [h(MkSpinner, { label: 'Loading data' })]),
      }),
    );
    expect(vueHtml).toContain('role="status"');
  });
});
