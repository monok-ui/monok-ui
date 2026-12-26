import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { matchesAcceptPattern } from '@monok-ui/core';
import { DurationPillRN, MaskedValueTextRN, setRnPrimitives } from '@monok-ui/react-native';

describe('Wave 65: File Accept & RN Wave 65', () => {
  it('matches advisory client-side MIME and extension patterns', () => {
    expect(matchesAcceptPattern({ name: 'photo.PNG', mimeType: 'image/png' }, ['image/*'])).toBe(true);
    expect(matchesAcceptPattern({ name: 'report.pdf', mimeType: 'application/pdf' }, ['.pdf'])).toBe(true);
    expect(matchesAcceptPattern({ name: 'evil.exe', mimeType: 'application/octet-stream' }, ['image/*', '.pdf'])).toBe(false);
    expect(matchesAcceptPattern({ name: 'any.bin' }, [])).toBe(true);
  });

  it('renders RN Wave 65 primitives cleanly during SSR', () => {
    setRnPrimitives({
      View: (p: Record<string, unknown>) => React.createElement('div', p),
      Text: (p: Record<string, unknown>) => React.createElement('span', p),
      Pressable: (p: Record<string, unknown>) => React.createElement('button', p),
      BackHandler: { addEventListener: () => ({ remove: () => {} }) },
      Platform: { OS: 'ios' },
    });
    expect(renderToStaticMarkup(React.createElement(MaskedValueTextRN, { value: 'alice@monok.ui', kind: 'email' }))).toContain('a***@monok.ui');
    expect(renderToStaticMarkup(React.createElement(DurationPillRN, { ms: 65_000 }))).toContain('1m 5s');
    setRnPrimitives(null);
  });
});
