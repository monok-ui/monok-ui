import { describe, expect, it, vi } from 'vitest';
import {
  createDrawerModeMachine,
  matchesMimePattern,
  parseMimeType,
} from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MimeTypeBadge, ResponsiveOverlayFrame } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkMimeTypeBadge, MkResponsiveOverlayFrame } from '@monok-ui/vue';

describe('Wave 71: RFC 9110 MIME guard & Responsive Drawer/Dialog mode', () => {
  it('parses RFC 9110 media types, extracts charset, matches patterns, and blocks active inline content', () => {
    expect(parseMimeType('Application/JSON; charset="UTF-8"')).toEqual({
      type: 'application',
      subtype: 'json',
      essence: 'application/json',
      charset: 'utf-8',
      isSafeInline: true,
    });
    expect(parseMimeType('image/svg+xml')?.isSafeInline).toBe(false);
    expect(parseMimeType('text/html; charset=utf-8')?.isSafeInline).toBe(false);
    expect(parseMimeType('application/xhtml+xml')?.isSafeInline).toBe(false);
    expect(parseMimeType('text/javascript')?.isSafeInline).toBe(false);
    expect(parseMimeType('not-a-mime')).toBeNull();
    expect(parseMimeType('a/b/c')).toBeNull();
    expect(matchesMimePattern('image/png', 'image/*')).toBe(true);
    expect(matchesMimePattern('image/png', '*/*')).toBe(true);
    expect(matchesMimePattern('image/png', 'application/pdf')).toBe(false);
    expect(matchesMimePattern('text/plain', 'text/plain')).toBe(true);
  });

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

  it('renders SSR-safe React and Vue markup for MimeTypeBadge and ResponsiveOverlayFrame', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(MimeTypeBadge, { mime: 'image/svg+xml' }),
        React.createElement(
          ResponsiveOverlayFrame,
          { open: true, viewportWidth: 390, title: 'Filters' },
          React.createElement('p', null, 'Body'),
        ),
      ),
    );
    expect(reactHtml).toContain('data-safe-inline="false"');
    expect(reactHtml).toContain('image/svg+xml (download only)');
    expect(reactHtml).toContain('data-presentation="drawer"');
    expect(reactHtml).toContain('aria-modal="true"');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () =>
          h('div', [
            h(MkMimeTypeBadge, { mime: 'application/pdf' }),
            h(
              MkResponsiveOverlayFrame,
              { open: true, viewportWidth: 1280, modality: 'non-modal', title: 'Inspector' },
              { default: () => h('p', 'Body') },
            ),
          ]),
      }),
    );
    expect(vueHtml).toContain('data-safe-inline="true"');
    expect(vueHtml).toContain('application/pdf');
    expect(vueHtml).toContain('data-presentation="dialog"');
    expect(vueHtml).not.toContain('aria-modal');
  });
});
