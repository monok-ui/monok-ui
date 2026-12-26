import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { resolveExternalLinkRel } from '@monok-ui/core';
import { ExternalLink } from '@monok-ui/react';

describe('Wave 67: Smart External Link rel', () => {
  it('merges noopener without forcing global noreferrer unless opted in', () => {
    expect(resolveExternalLinkRel({ target: '_blank' })).toBe('noopener');
    expect(resolveExternalLinkRel({ target: '_blank', stripReferrer: true, ugc: true })).toBe(
      'noopener noreferrer ugc'
    );
    expect(resolveExternalLinkRel({ target: '_self' })).toBeUndefined();
  });

  it('renders ExternalLink cleanly during SSR', () => {
    const link = renderToStaticMarkup(
      React.createElement(ExternalLink, { href: 'https://monok.ui' }, 'Docs')
    );
    expect(link).toContain('rel="noopener"');
    expect(link).not.toContain('noreferrer');
  });
});
