import { describe, expect, it } from 'vitest';
import { resolveProgressLabel } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProgressStatusBar } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkProgressStatusBar } from '@monok-ui/vue';

describe('Wave 75: ProgressStatusBar', () => {
  it('suppresses aria-valuenow when indeterminate and clamps determinate bounds', () => {
    const ind = resolveProgressLabel({ indeterminate: true });
    expect(ind.role).toBe('progressbar');
    expect(ind.ariaValueNow).toBeUndefined();
    expect(ind.ariaValueText).toBeUndefined();

    const det = resolveProgressLabel({ value: 120, min: 0, max: 100 });
    expect(det.percent).toBe(100);
    expect(det.ariaValueNow).toBe(100);
    expect(det.ariaValueText).toBe('100%');
  });

  it('renders SSR-safe React and Vue markup for ProgressStatusBar', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(ProgressStatusBar, { label: 'Deploy', value: 64 }),
    );
    expect(reactHtml).toContain('role="progressbar"');
    expect(reactHtml).toContain('aria-valuenow="64"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkProgressStatusBar, { label: 'Sync', indeterminate: true }),
      }),
    );
    expect(vueHtml).toContain('data-indeterminate="true"');
    expect(vueHtml).not.toContain('aria-valuenow');
  });
});
