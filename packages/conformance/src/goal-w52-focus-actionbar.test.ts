import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createActionBarMachine,
  createFocusScopeMachine,
  isTopFocusScope,
} from '@monok-ui/core';
import { A11yStatusBadge, SelectionActionBar } from '@monok-ui/react';

describe('Wave 52: FocusScope Stack, Selection ActionBar & Wave 52 Adapters (MUI-P-264 / MUI-P-265)', () => {
  it('enforces topmost-only FocusScope traps and restores stack order on pop', () => {
    const tops: Array<string | null> = [];
    const stack = createFocusScopeMachine({ onTopChange: (id) => tops.push(id) });

    stack.send({ type: 'PUSH', scopeId: 'dialog', restoreFocusId: 'open-btn' });
    stack.send({ type: 'PUSH', scopeId: 'popover', restoreFocusId: 'menu-btn' });
    expect(isTopFocusScope(stack.getSnapshot(), 'dialog')).toBe(false);
    expect(isTopFocusScope(stack.getSnapshot(), 'popover')).toBe(true);

    stack.send({ type: 'POP', scopeId: 'popover' });
    expect(isTopFocusScope(stack.getSnapshot(), 'dialog')).toBe(true);
    expect(tops).toEqual(['dialog', 'popover', 'dialog']);
    stack.destroy();
  });

  it('auto-closes ActionBar at 0, locks concurrent actions, and renders SSR', () => {
    const onAction = vi.fn();
    const onClear = vi.fn();
    const bar = createActionBarMachine({ selectedCount: 3, onAction, onClear });

    expect(bar.getSnapshot().open).toBe(true);
    bar.send({ type: 'RUN_ACTION', actionId: 'archive' });
    bar.send({ type: 'RUN_ACTION', actionId: 'delete' }); // Ignored while busy
    expect(onAction).toHaveBeenCalledTimes(1);

    bar.send({ type: 'FINISH_ACTION' });
    bar.send({ type: 'SET_COUNT', count: 0 });
    expect(bar.getSnapshot().open).toBe(false);

    bar.send({ type: 'SET_COUNT', count: 2 });
    bar.send({ type: 'CLEAR' });
    expect(onClear).toHaveBeenCalledTimes(1);
    bar.destroy();

    expect(
      renderToStaticMarkup(
        React.createElement(SelectionActionBar, {
          selectedCount: 2,
          actions: [{ id: 'del', label: 'Delete' }],
        })
      )
    ).toContain('2 selected');
    expect(
      renderToStaticMarkup(
        React.createElement(A11yStatusBadge, { reduceMotionEnabled: true, prefersLargeText: true })
      )
    ).toContain('Reduced Motion');
  });
});
