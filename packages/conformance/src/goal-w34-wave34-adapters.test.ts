import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Menubar, RangeSlider } from '@monok-ui/react/wave34';

describe('Wave 34 adapters SSR smoke (MUI-P-169)', () => {
  it('renders RangeSlider with two independent role="slider" thumbs and logical inline styles', () => {
    const html = renderToStaticMarkup(
      React.createElement(RangeSlider, {
        defaultValue: [25, 75],
        min: 0,
        max: 100,
        startLabel: 'Min price',
        endLabel: 'Max price',
      })
    );
    expect(html).toContain('aria-label="Min price"');
    expect(html).toContain('aria-label="Max price"');
    expect(html).toContain('aria-valuenow="25"');
    expect(html).toContain('aria-valuenow="75"');
    expect(html).toContain('inset-inline-start');
  });

  it('renders Menubar with role="menubar" and roving menuitem triggers', () => {
    const html = renderToStaticMarkup(
      React.createElement(Menubar, {
        menus: [
          { id: 'file', label: 'File', items: [{ id: 'new', label: 'New' }] },
          { id: 'edit', label: 'Edit', items: [{ id: 'undo', label: 'Undo' }] },
        ],
      })
    );
    expect(html).toContain('role="menubar"');
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');
  });
});
