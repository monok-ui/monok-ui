import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createBatchSelectMachine } from '@monok-ui/core';
import { PermissionStatusPill } from '@monok-ui/react';

describe('Wave 54: StickyHeader Hysteresis, BatchSelect & PermissionStatusPill (MUI-P-274 / MUI-P-275)', () => {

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

  it('renders PermissionStatusPill cleanly during SSR', () => {

    const pillHtml = renderToStaticMarkup(
      React.createElement(PermissionStatusPill, { capability: 'Camera', state: 'denied' })
    );
    expect(pillHtml).toContain('data-state="denied"');
    expect(pillHtml).toContain('Camera: Denied');
  });
});
