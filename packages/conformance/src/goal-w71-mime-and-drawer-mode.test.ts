import { describe, expect, it, vi } from 'vitest';
import { createDrawerModeMachine } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResponsiveOverlayFrame } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkResponsiveOverlayFrame } from '@monok-ui/vue';

describe('Wave 71: Responsive Drawer/Dialog mode', () => {
  it('switches presentation between drawer and dialog while preserving open, modality, and reducedMotion', () => {
    const onRequestClose = vi.fn();
    const m = createDrawerModeMachine({
      viewportWidth: 390,
      breakpointPx: 768,
      modality: 'modal',
      reducedMotion: true,
      onRequestClose,
    });
    expect(m.getSnapshot().open).toBe(false);
    expect(m.getSnapshot().presentation).toBe('drawer');
    expect(m.getSnapshot().animationMode).toBe('immediate');
    expect(m.getSnapshot().locksScroll).toBe(false);

    m.send({ type: 'OPEN' });
    expect(m.getSnapshot().open).toBe(true);
    expect(m.getSnapshot().locksScroll).toBe(true);
    expect(m.getSnapshot().trapsFocus).toBe(true);
    expect(m.getSnapshot().rendersBackdrop).toBe(true);

    m.replaceProps({
      viewportWidth: 1280,
      breakpointPx: 768,
      modality: 'trap-focus',
      reducedMotion: false,
      onRequestClose,
    });
    expect(m.getSnapshot().open).toBe(true);
    expect(m.getSnapshot().presentation).toBe('dialog');
    expect(m.getSnapshot().locksScroll).toBe(false);
    expect(m.getSnapshot().trapsFocus).toBe(true);
    expect(m.getSnapshot().rendersBackdrop).toBe(false);
    expect(m.getSnapshot().animationMode).toBe('animated');

    m.send({ type: 'REQUEST_DISMISS' });
    expect(onRequestClose).toHaveBeenCalledTimes(1);

    // Controlled open ignores internal CLOSE events.
    m.replaceProps({ open: true, viewportWidth: 1280, breakpointPx: 768 });
    m.send({ type: 'CLOSE' });
    expect(m.getSnapshot().open).toBe(true);
  });

  it('renders SSR-safe React and Vue markup for ResponsiveOverlayFrame', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        ResponsiveOverlayFrame,
        { open: true, viewportWidth: 390, title: 'Filters' },
        React.createElement('p', null, 'Body'),
      ),
    );
    expect(reactHtml).toContain('data-presentation="drawer"');
    expect(reactHtml).toContain('aria-modal="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(
            MkResponsiveOverlayFrame,
            { open: true, viewportWidth: 1280, modality: 'non-modal', title: 'Inspector' },
            { default: () => h('p', 'Body') },
          ),
      }),
    );
    expect(vueHtml).toContain('data-presentation="dialog"');
    expect(vueHtml).not.toContain('aria-modal');
  });
});
