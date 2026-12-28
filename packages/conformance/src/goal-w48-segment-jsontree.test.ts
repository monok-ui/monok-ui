import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createJsonTreeMachine } from '@monok-ui/core';
import { JsonTreeView } from '@monok-ui/react';

describe('Wave 48 Century Milestones: SegmentGroup, JsonTreeView & Wave 47 Adapters (MUI-P-245 / MUI-P-246)', () => {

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
        React.createElement(JsonTreeView, { data: { license: 'MIT' } })
      )
    ).toContain('license');
  });
});
