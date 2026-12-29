import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatChordDisplay, matchesChord } from '@monok-ui/core';
import { ShortcutChordBadge } from '@monok-ui/react';

describe('Wave 58: TextTruncate, ShortcutMatch & Wave 58 Adapters (MUI-P-294 / MUI-P-295)', () => {

  it('matches and formats Mod chords identically across macOS and Windows/Linux', () => {
    expect(matchesChord('Mod+Shift+K', { key: 'k', metaKey: true, shiftKey: true }, true)).toBe(true);
    expect(matchesChord('Mod+Shift+K', { key: 'k', ctrlKey: true, shiftKey: true }, true)).toBe(false);
    expect(matchesChord('Mod+Shift+K', { key: 'k', ctrlKey: true, shiftKey: true }, false)).toBe(true);
    expect(formatChordDisplay('Mod+Shift+K', true)).toBe('⇧⌘K');
    expect(formatChordDisplay('Mod+Shift+K', false)).toBe('Ctrl+Shift+K');
  });

  it('renders ShortcutChordBadge cleanly during SSR', () => {

    const chordHtml = renderToStaticMarkup(
      React.createElement(ShortcutChordBadge, { chord: 'Mod+K', isMac: false })
    );
    expect(chordHtml).toContain('Ctrl+K');
  });
});
