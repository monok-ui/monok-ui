import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import {
  clampSplitRatio,
  computeVirtualWindow,
  stepSplitRatio,
  strokeToSvgPath,
} from '@monok-ui/core';
import { MonokProvider, SignaturePad, SplitPane, VirtualList } from '@monok-ui/react';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('MUI-P-022: VirtualList, Splitter & SignaturePad', () => {
  it('computes bounded virtual windows and handles empty lists', () => {
    expect(
      computeVirtualWindow({ totalCount: 0, itemHeight: 40, viewportHeight: 200, scrollTop: 0 })
    ).toEqual({ startIndex: 0, endIndex: 0, offsetTop: 0, totalHeight: 0, visibleCount: 0 });

    const w = computeVirtualWindow({
      totalCount: 1000,
      itemHeight: 40,
      viewportHeight: 200,
      scrollTop: 800,
      overscan: 2,
    });
    expect(w.startIndex).toBe(18);
    expect(w.endIndex).toBe(27);
    expect(w.offsetTop).toBe(720);
    expect(w.totalHeight).toBe(40_000);
  });

  it('clamps and steps split ratios and formats smooth SVG signature paths', () => {
    expect(clampSplitRatio(0.01, { minRatio: 0.2, maxRatio: 0.8 })).toBe(0.2);
    expect(stepSplitRatio(0.5, 0.1, { minRatio: 0.2, maxRatio: 0.8 })).toBe(0.6);
    expect(strokeToSvgPath([])).toBe('');
    expect(strokeToSvgPath([{ x: 10, y: 10 }])).toContain('M 10 10');
    expect(
      strokeToSvgPath([
        { x: 0, y: 0 },
        { x: 10, y: 20 },
        { x: 20, y: 10 },
      ])
    ).toContain('Q 10 20 15 15');
  });

  it('renders VirtualList, keyboard-resizable SplitPane, and SignaturePad cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        React.createElement(
          MonokProvider,
          null,
          React.createElement(VirtualList, {
            items: Array.from({ length: 500 }, (_, i) => `Row ${i}`),
            itemHeight: 32,
            height: 160,
            overscan: 1,
            renderItem: (item) => React.createElement('span', null, String(item)),
          }),
          React.createElement(SplitPane, {
            defaultRatio: 0.4,
            primary: React.createElement('div', null, 'Left'),
            secondary: React.createElement('div', null, 'Right'),
          }),
          React.createElement(SignaturePad, { width: 240, height: 100 })
        )
      );
    });

    // Only viewport + overscan rows should render (not all 500!)
    const renderedRows = container.querySelectorAll('[data-scope="virtual-list"][data-part="content"] > div');
    expect(renderedRows.length).toBeLessThan(20);

    // ArrowRight resizes SplitPane handle from 40 -> 45
    const handle = container.querySelector('[role="separator"]') as HTMLElement;
    expect(handle.getAttribute('aria-valuenow')).toBe('40');
    await act(async () => {
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    });
    expect(handle.getAttribute('aria-valuenow')).toBe('45');

    expect(container.querySelector('[data-scope="signature"][data-part="surface"]')).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
