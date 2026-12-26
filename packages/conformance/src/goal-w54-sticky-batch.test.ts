import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  createBatchSelectMachine,
  createStickyHeaderMachine,
  resolveStickyElevation,
} from '@monok-ui/core';
import { PermissionStatusPill, StickyElevationHeader } from '@monok-ui/react';

describe('Wave 54: StickyHeader Hysteresis, BatchSelect & PermissionStatusPill (MUI-P-274 / MUI-P-275)', () => {
  it('applies asymmetric scroll hysteresis to prevent sticky-header border flicker', () => {
    expect(resolveStickyElevation(false, 12, 16, 8)).toBe(false);
    expect(resolveStickyElevation(false, 16, 16, 8)).toBe(true);
    // Remains elevated while oscillating inside the hysteresis band (9..15)
    expect(resolveStickyElevation(true, 10, 16, 8)).toBe(true);
    expect(resolveStickyElevation(true, 8, 16, 8)).toBe(false);

    const transitions: boolean[] = [];
    const header = createStickyHeaderMachine({
      enterPx: 20,
      exitPx: 10,
      onElevatedChange: (v) => transitions.push(v),
    });
    header.send({ type: 'SCROLL', scrollTop: 22 });
    header.send({ type: 'SCROLL', scrollTop: 15 });
    header.send({ type: 'SCROLL', scrollTop: 5 });
    expect(transitions).toEqual([true, false]);
    header.destroy();
  });

  it('handles Shift-range batch selection, disabled skipping, and memoized snapshot arrays', () => {
    const items = [
      { id: 'a' },
      { id: 'b', disabled: true },
      { id: 'c' },
      { id: 'd' },
    ];
    const batch = createBatchSelectMachine({ items });
    batch.send({ type: 'TOGGLE', id: 'a' });
    const firstIds = batch.getSnapshot().selectedIds;
    // Unchanged snapshot keeps identical array reference for React 19 useSyncExternalStore
    expect(batch.getSnapshot().selectedIds).toBe(firstIds);

    batch.send({ type: 'SELECT_RANGE', toId: 'c' });
    expect(batch.getSnapshot().selectedIds).toEqual(['a', 'c']);
    expect(batch.getSnapshot().indeterminate).toBe(true);
    expect(batch.getSnapshot().allSelected).toBe(false);

    batch.send({ type: 'SELECT_ALL' });
    expect(batch.getSnapshot().selectedIds).toEqual(['a', 'c', 'd']);
    expect(batch.getSnapshot().allSelected).toBe(true);

    batch.send({ type: 'CLEAR' });
    expect(batch.getSnapshot().selectedCount).toBe(0);
    batch.destroy();
  });

  it('renders StickyElevationHeader and PermissionStatusPill cleanly during SSR', () => {
    const headerHtml = renderToStaticMarkup(
      React.createElement(StickyElevationHeader, { scrollTop: 32, enterPx: 16, exitPx: 8 }, 'Title')
    );
    expect(headerHtml).toContain('data-elevated="true"');

    const pillHtml = renderToStaticMarkup(
      React.createElement(PermissionStatusPill, { capability: 'Camera', state: 'denied' })
    );
    expect(pillHtml).toContain('data-state="denied"');
    expect(pillHtml).toContain('Camera: Denied');
  });
});
