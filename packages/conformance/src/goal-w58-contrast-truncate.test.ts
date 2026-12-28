import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  formatChordDisplay,
  matchesChord,
  truncateEnd,
  truncateMiddle,
} from '@monok-ui/core';
import { ShortcutChordBadge } from '@monok-ui/react';

describe('Wave 58: TextTruncate, ShortcutMatch & Wave 58 Adapters (MUI-P-294 / MUI-P-295)', () => {
  it('truncates text cleanly from end and middle while preserving suffixes', () => {
    expect(truncateEnd('hello world', 8)).toBe('hello w…');
    expect(truncateEnd('short', 10)).toBe('short');
    expect(truncateMiddle('deploy-log-2026.tar.gz', 6, 7)).toBe('deploy….tar.gz');
    expect(truncateMiddle('abc123', 4, 4)).toBe('abc123');
    expect(truncateEnd('anything', Number.NaN)).toBe('');
  });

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
