import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  computeScrollSpyActive,
  createHotkeyScopeStack,
  createScrollSpyMachine,
} from '@monok-ui/core';
import { KeyboardInsetSpacer, ScrollSpyNav } from '@monok-ui/react';

describe('Wave 53: ScrollSpy, HotkeyScope & KeyboardInsetSpacer (MUI-P-269 / MUI-P-270)', () => {
  it('computes ScrollSpy active section across offset thresholds and scroll bottom snap', () => {
    const sections = [
      { id: 'intro', top: 0 },
      { id: 'install', top: 320 },
      { id: 'usage', top: 760 },
      { id: 'faq', top: 920 },
    ];
    expect(computeScrollSpyActive({ sections, scrollTop: 0, offsetPx: 80 })).toBe('intro');
    expect(computeScrollSpyActive({ sections, scrollTop: 260, offsetPx: 80 })).toBe('install');
    expect(computeScrollSpyActive({ sections, scrollTop: 700, offsetPx: 80 })).toBe('usage');
    // At bottom of scrollable container, short trailing section becomes active
    expect(
      computeScrollSpyActive({
        sections,
        scrollTop: 500,
        offsetPx: 40,
        viewportHeight: 500,
        scrollHeight: 1000,
      })
    ).toBe('faq');

    const spy = createScrollSpyMachine({ sections, offsetPx: 80 });
    spy.send({ type: 'JUMP', id: 'usage' });
    expect(spy.getSnapshot().activeId).toBe('usage');
    spy.destroy();
  });

  it('isolates nested keyboard shortcut scopes to the topmost entry without popping root', () => {
    const scopes = createHotkeyScopeStack('global');
    expect(scopes.shouldHandle('global')).toBe(true);
    expect(scopes.isActive('dialog')).toBe(false);

    scopes.push('dialog');
    expect(scopes.shouldHandle('global')).toBe(false);
    expect(scopes.shouldHandle('dialog')).toBe(true);

    scopes.push('palette');
    expect(scopes.shouldHandle('dialog')).toBe(false);
    expect(scopes.shouldHandle('palette')).toBe(true);

    // Popping non-top scope preserves top; popping root is ignored
    scopes.pop('global');
    expect(scopes.getSnapshot().depth).toBe(3);
    scopes.pop('dialog');
    expect(scopes.getSnapshot().activeScope).toBe('palette');

    scopes.pop('palette');
    expect(scopes.shouldHandle('global')).toBe(true);
    scopes.reset();
    expect(scopes.getSnapshot().stack).toEqual(['global']);
  });

  it('renders ScrollSpyNav and KeyboardInsetSpacer cleanly during SSR', () => {
    const navHtml = renderToStaticMarkup(
      React.createElement(ScrollSpyNav, {
        items: [
          { id: 'overview', label: 'Overview', top: 0 },
          { id: 'api', label: 'API', top: 400 },
        ],
        scrollTop: 0,
      })
    );
    expect(navHtml).toContain('aria-current="location"');
    expect(navHtml).toContain('Overview');

    const spacerHtml = renderToStaticMarkup(
      React.createElement(KeyboardInsetSpacer, { heightPx: 300, animationDurationMs: 280 })
    );
    expect(spacerHtml).toContain('data-visible="true"');
    expect(spacerHtml).toContain('--mk-keyboard-inset:300px');

    const clampedHtml = renderToStaticMarkup(
      React.createElement(KeyboardInsetSpacer, { heightPx: Number.NaN, animationDurationMs: 5000 })
    );
    expect(clampedHtml).toContain('data-visible="false"');
    expect(clampedHtml).toContain('--mk-keyboard-duration:1000ms');
  });
});
