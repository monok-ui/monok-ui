import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  compileJsonPointer,
  escapeJsonPointerToken,
  getByJsonPointer,
  parseJsonPointer,
  resolveExternalLinkRel,
  unescapeJsonPointerToken,
} from '@monok-ui/core';
import { ExternalLink, JsonPathPill } from '@monok-ui/react';

describe('Wave 67: RFC 6901 JSON Pointer, Smart External Link rel & 57 CSS (MUI-P-340 / MUI-P-341)', () => {
  it('handles RFC 6901 escape/unescape order and blocks prototype pollution', () => {
    expect(escapeJsonPointerToken('a/b~c')).toBe('a~1b~0c');
    expect(unescapeJsonPointerToken('~01')).toBe('~1');
    expect(compileJsonPointer(['a/b', 'c~d'])).toBe('/a~1b/c~0d');
    expect(parseJsonPointer('/__proto__/polluted')).toBeNull();
    expect(parseJsonPointer('/constructor/prototype')).toBeNull();
    expect(getByJsonPointer({ 'a/b': { '~1': 42 } }, '/a~1b/~01')).toBe(42);
    expect(getByJsonPointer({ a: 1 }, '/toString')).toBeUndefined();
  });

  it('merges noopener without forcing global noreferrer unless opted in', () => {
    expect(resolveExternalLinkRel({ target: '_blank' })).toBe('noopener');
    expect(resolveExternalLinkRel({ target: '_blank', stripReferrer: true, ugc: true })).toBe(
      'noopener noreferrer ugc'
    );
    expect(resolveExternalLinkRel({ target: '_self' })).toBeUndefined();
  });

  it('renders JsonPathPill and ExternalLink cleanly during SSR', () => {
    expect(renderToStaticMarkup(React.createElement(JsonPathPill, { tokens: ['items', 'a/b'] }))).toContain(
      '/items/a~1b'
    );
    const link = renderToStaticMarkup(
      React.createElement(ExternalLink, { href: 'https://monok.ui' }, 'Docs')
    );
    expect(link).toContain('rel="noopener"');
    expect(link).not.toContain('noreferrer');
  });
});
