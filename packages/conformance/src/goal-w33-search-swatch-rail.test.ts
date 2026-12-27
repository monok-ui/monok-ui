import { describe, expect, it, vi } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  createColorSwatchPickerMachine,
  createNavigationRailMachine,
  createSearchFieldMachine,
  resolveNavigationLayoutMode,
} from '@monok-ui/core';
import {
  ColorSwatchPicker,
  NavigationRail,
} from '@monok-ui/react/wave33';
import { SearchField } from '@monok-ui/react/search-field';

describe('Wave 33: SearchField, ColorSwatchPicker, NavigationRail', () => {
  it('search-field handles IME guard, Escape clear, and deduplicated recent queries', () => {
    const onSubmit = vi.fn();
    const onClear = vi.fn();
    const m = createSearchFieldMachine({
      maxRecent: 2,
      defaultRecent: ['alpha', 'beta'],
      onSubmit,
      onClear,
    });

    m.send({ type: 'CHANGE', value: '  gamma  ' });
    m.send({ type: 'KEY', key: 'Enter', isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();

    m.send({ type: 'KEY', key: 'Enter', isComposing: false });
    expect(onSubmit).toHaveBeenCalledWith('gamma');
    expect(m.getSnapshot().recentQueries).toEqual(['gamma', 'alpha']);

    // Memoized reference check
    expect(m.getSnapshot().recentQueries).toBe(m.getSnapshot().recentQueries);

    m.send({ type: 'KEY', key: 'Escape' });
    expect(m.getSnapshot().value).toBe('');
    expect(onClear).toHaveBeenCalledTimes(1);

    // SSR markup smoke
    const html = renderToStaticMarkup(React.createElement(SearchField, { defaultValue: 'test' }));
    expect(html).toContain('type="search"');
    expect(html).toContain('data-part="clear"');
  });

  it('color-swatch-picker normalizes hex, computes readable checkmarks, mirrors RTL, and memoizes', () => {
    const onValueChange = vi.fn();
    const m = createColorSwatchPickerMachine({
      swatches: [
        { value: '#fff', label: 'White' },
        { value: '#0062d6', label: 'Cobalt' },
        { value: '#111318', label: 'Ink', disabled: true },
        { value: '#0f766e', label: 'Teal' },
      ],
      columns: 2,
      direction: 'rtl',
      onValueChange,
    });

    expect(m.getSnapshot().items).toBe(m.getSnapshot().items);
    expect(m.getSnapshot().items[0]?.textColor).toBe('#111318');
    expect(m.getSnapshot().items[1]?.textColor).toBe('#FFFFFF');
    expect(m.getSnapshot().items[0]?.value).toBe('#FFFFFF');

    // In RTL, ArrowLeft advances index 0 -> 1
    m.send({ type: 'KEY', key: 'ArrowLeft' });
    expect(m.getSnapshot().focusedIndex).toBe(1);
    m.send({ type: 'KEY', key: 'Enter' });
    expect(m.getSnapshot().selectedValue).toBe('#0062D6');
    expect(onValueChange).toHaveBeenCalledWith('#0062D6', expect.objectContaining({ label: 'Cobalt' }));

    // Disabled swatch skipped by ArrowDown/End
    m.send({ type: 'KEY', key: 'ArrowRight' });
    expect(m.getSnapshot().focusedIndex).toBe(0);
    m.send({ type: 'KEY', key: 'End' });
    expect(m.getSnapshot().focusedIndex).toBe(3);

    // ArrowUp over disabled index 1 (columns=2) continues outward from target=1 to land on 0 (not 2)
    const grid = createColorSwatchPickerMachine({
      swatches: [
        { value: '#fff', label: 'White' },
        { value: '#111', label: 'Ink', disabled: true },
        { value: '#0062d6', label: 'Cobalt' },
        { value: '#0f766e', label: 'Teal' },
      ],
      columns: 2,
    });
    grid.send({ type: 'FOCUS_INDEX', index: 3 });
    grid.send({ type: 'KEY', key: 'ArrowUp' });
    expect(grid.getSnapshot().focusedIndex).toBe(0);

    const html = renderToStaticMarkup(
      React.createElement(ColorSwatchPicker, {
        swatches: [{ value: '#0062d6', label: 'Cobalt' }],
        defaultValue: '#0062d6',
      })
    );
    expect(html).toContain('aria-label="Cobalt (#0062D6)"');
    expect(html).toContain('aria-checked="true"');
  });

  it('navigation-rail adapts across compact/medium/expanded and preserves user overrides', () => {
    expect(resolveNavigationLayoutMode(420)).toBe('compact');
    expect(resolveNavigationLayoutMode(768)).toBe('medium');
    expect(resolveNavigationLayoutMode(1280)).toBe('expanded');
    expect(resolveNavigationLayoutMode(Number.NaN)).toBe('expanded');

    const onModeChange = vi.fn();
    const m = createNavigationRailMachine({
      items: [
        { id: 'home', label: 'Home' },
        { id: 'market', label: 'Marketplace' },
        { id: 'settings', label: 'Settings' },
      ],
      viewportWidthPx: 768,
      onModeChange,
    });
    expect(m.getSnapshot().mode).toBe('medium');
    expect(m.getSnapshot().showLabels).toBe(false);

    m.send({ type: 'TOGGLE_EXPANDED' });
    expect(m.getSnapshot().mode).toBe('expanded');
    expect(onModeChange).toHaveBeenLastCalledWith('expanded');

    // Compact forces bottom bar even when userExpanded is true
    m.send({ type: 'SET_VIEWPORT', widthPx: 390 });
    expect(m.getSnapshot().mode).toBe('compact');
    expect(m.getSnapshot().isBottomBar).toBe(true);

    m.send({ type: 'KEY', key: 'ArrowRight' });
    m.send({ type: 'KEY', key: 'Enter' });
    expect(m.getSnapshot().activeId).toBe('market');

    const html = renderToStaticMarkup(
      React.createElement(NavigationRail, {
        items: [{ id: 'home', label: 'Home', badgeCount: 3 }],
        viewportWidthPx: 1200,
      })
    );
    expect(html).toContain('data-mode="expanded"');
    expect(html).toContain('data-part="badge"');
  });
});
