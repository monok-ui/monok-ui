import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FilterBuilder, FloatingPanel } from '@monok-ui/react';

describe('Wave 41: React FloatingPanel & FilterBuilder wave40 adapters (MUI-P-211)', () => {
  it('renders FloatingPanel and FilterBuilder SSR markup cleanly with logical styles', () => {
    const panelHtml = renderToStaticMarkup(
      React.createElement(FloatingPanel, { title: 'Inspector' }, 'Ready')
    );
    expect(panelHtml).toContain('role="dialog"');
    expect(panelHtml).toContain('Inspector');
    expect(panelHtml).toContain('inset-inline-start');

    const fbHtml = renderToStaticMarkup(
      React.createElement(FilterBuilder, {
        defaultRules: [{ id: '1', field: 'tier', operator: 'eq', value: 'community' }],
      })
    );
    expect(fbHtml).toContain('tier');
    expect(fbHtml).toContain('community');
    expect(fbHtml).toContain('Clear all');
  });
});
