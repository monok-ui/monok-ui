import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createJsonTreeMachine,
  createSegmentGroupMachine,
} from '@monok-ui/core';
import { JsonTreeView, SegmentGroup } from '@monok-ui/react';

describe('Wave 48 Century Milestones: SegmentGroup, JsonTreeView & Wave 47 Adapters (MUI-P-245 / MUI-P-246)', () => {
  it('supports SegmentGroup RTL-mirrored arrow navigation and disabled skipping', () => {
    const onValueChange = vi.fn();
    const seg = createSegmentGroupMachine({
      items: [
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week', disabled: true },
        { value: 'month', label: 'Month' },
      ],
      dir: 'rtl',
      onValueChange,
    });

    expect(seg.getSnapshot().value).toBe('day');
    // RTL ArrowLeft moves forward, skipping disabled 'week'.
    seg.send({ type: 'KEY', key: 'ArrowLeft' });
    expect(seg.getSnapshot().value).toBe('month');
    seg.send({ type: 'KEY', key: 'Home' });
    expect(seg.getSnapshot().value).toBe('day');
    expect(onValueChange).toHaveBeenCalled();
    seg.destroy();
  });

  it('flattens JsonTree safely with cycle protection, memoized nodes, and renders SSR', () => {
    const payload: Record<string, unknown> = { name: 'Monok', meta: { mit: true } };
    payload.self = payload;

    const tree = createJsonTreeMachine({ data: payload, maxDepth: 4 });
    const snap1 = tree.getSnapshot();
    const snap2 = tree.getSnapshot();
    expect(snap1.visibleNodes).toBe(snap2.visibleNodes); // Memoized ref check!
    expect(snap1.visibleNodes.some((n) => n.kind === 'circular')).toBe(true);

    tree.send({ type: 'EXPAND_ALL' });
    expect(tree.getSnapshot().visibleNodes.some((n) => n.key === 'mit')).toBe(true);
    tree.send({ type: 'COLLAPSE_ALL' });
    expect(tree.getSnapshot().visibleNodes.length).toBe(1);
    tree.destroy();

    expect(
      renderToStaticMarkup(
        React.createElement(SegmentGroup, {
          items: [{ value: 'a', label: 'Crisp' }],
        })
      )
    ).toContain('Crisp');
    expect(
      renderToStaticMarkup(
        React.createElement(JsonTreeView, { data: { license: 'MIT' } })
      )
    ).toContain('license');
  });
});
