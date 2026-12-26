import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  createDisclosureGroupMachine,
  createInlineConfirmMachine,
} from '@monok-ui/core';
import { DisclosureGroup, InlineConfirm } from '@monok-ui/react';

describe('Wave 44: DisclosureGroup, InlineConfirm & Wave 43 Adapters (MUI-P-227 / MUI-P-228)', () => {
  it('supports DisclosureGroup single vs multiple expanded modes', () => {
    const single = createDisclosureGroupMachine({
      itemIds: ['a', 'b', 'c'],
      allowsMultipleExpanded: false,
    });
    single.send({ type: 'TOGGLE', id: 'a' });
    single.send({ type: 'TOGGLE', id: 'b' });
    expect(single.getSnapshot().expandedIds).toEqual(['b']);
    single.destroy();

    const multi = createDisclosureGroupMachine({
      itemIds: ['a', 'b'],
      allowsMultipleExpanded: true,
    });
    multi.send({ type: 'EXPAND_ALL' });
    expect(multi.getSnapshot().expandedIds).toEqual(['a', 'b']);
    multi.send({ type: 'COLLAPSE_ALL' });
    expect(multi.getSnapshot().expandedIds).toEqual([]);
    multi.destroy();
  });

  it('guards InlineConfirm against rapid double-click and auto-resets after timeout', () => {
    let now = 1000;
    const onConfirm = vi.fn();
    const confirm = createInlineConfirmMachine({
      armingGuardMs: 250,
      autoResetMs: 4000,
      now: () => now,
      onConfirm,
    });

    confirm.send({ type: 'PRESS' });
    expect(confirm.getSnapshot().phase).toBe('armed');
    // Rapid accidental double-click within 100ms is ignored!
    now += 100;
    confirm.send({ type: 'PRESS' });
    expect(confirm.getSnapshot().phase).toBe('armed');
    expect(onConfirm).not.toHaveBeenCalled();

    // Auto-reset after idle window.
    now += 4100;
    confirm.send({ type: 'TICK' });
    expect(confirm.getSnapshot().phase).toBe('idle');

    // Intentional two-step confirm succeeds.
    confirm.send({ type: 'PRESS' });
    now += 500;
    confirm.send({ type: 'PRESS' });
    expect(confirm.getSnapshot().phase).toBe('confirmed');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    confirm.destroy();

    expect(
      renderToStaticMarkup(
        React.createElement(DisclosureGroup, {
          sections: [{ id: 's1', title: 'Security', content: 'MIT licensed' }],
          defaultExpandedIds: ['s1'],
        })
      )
    ).toContain('MIT licensed');
    expect(
      renderToStaticMarkup(React.createElement(InlineConfirm, { idleLabel: 'Revoke' }))
    ).toContain('Revoke');
  });
});
