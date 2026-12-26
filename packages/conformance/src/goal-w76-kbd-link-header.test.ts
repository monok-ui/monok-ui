import { describe, expect, it } from 'vitest';
import { formatKbdChord } from '@monok-ui/core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { KbdHint } from '@monok-ui/react';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { MkKbdHint } from '@monok-ui/vue';

describe('Wave 76: KbdHint platform keycaps', () => {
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

  it('renders SSR-safe React and Vue markup for KbdHint', async () => {
    const reactHtml = renderToStaticMarkup(
      React.createElement(KbdHint, { chord: 'Mod+K', platform: 'mac' }),
    );
    expect(reactHtml).toContain('aria-label="Command + K"');
    expect(reactHtml).toContain('⌘K');

    const vueHtml = await renderToString(
      createSSRApp({
        render: () => h(MkKbdHint, { chord: 'Mod+K', platform: 'win' }),
      }),
    );
    expect(vueHtml).toContain('Ctrl+K');
  });
});
