import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it } from 'vitest';
import {
  computeFloatingPosition,
  nextSortState,
  sortAndPaginateRows,
} from '@monok-ui/core';
import { SortableDataTable } from '@monok-ui/react';
import { MkSortableDataTable } from '@monok-ui/vue';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 22: table-sort pipeline, floating positioner & SortableDataTable', () => {
  it('sortAndPaginateRows keeps nulls last regardless of direction and ties stable', () => {
    const rows = [
      { id: '1', name: 'B', score: 20 },
      { id: '2', name: 'A', score: null },
      { id: '3', name: 'C', score: 20 },
      { id: '4', name: 'D', score: 5 },
    ];
    const cols = [{ id: 'score', accessor: (r: typeof rows[number]) => r.score }];

    const asc = sortAndPaginateRows(rows, cols, { columnId: 'score', direction: 'asc' });
    expect(asc.rows.map((r) => r.id)).toEqual(['4', '1', '3', '2']);

    const desc = sortAndPaginateRows(rows, cols, { columnId: 'score', direction: 'desc' });
    expect(desc.rows.map((r) => r.id)).toEqual(['1', '3', '4', '2']);

    const paged = sortAndPaginateRows(rows, cols, { columnId: 'score', direction: 'asc' }, { page: 2, pageSize: 2 });
    expect(paged.pageCount).toBe(2);
    expect(paged.rows.map((r) => r.id)).toEqual(['3', '2']);

    expect(nextSortState({ columnId: null, direction: null }, 'score')).toEqual({ columnId: 'score', direction: 'asc' });
    expect(nextSortState({ columnId: 'score', direction: 'asc' }, 'score')).toEqual({ columnId: 'score', direction: 'desc' });
    expect(nextSortState({ columnId: 'score', direction: 'desc' }, 'score')).toEqual({ columnId: null, direction: null });

    const withNaN = [
      { id: '1', score: 20 },
      { id: '2', score: Number.NaN },
      { id: '3', score: 5 },
    ];
    const nanCols = [{ id: 'score', accessor: (r: typeof withNaN[number]) => r.score }];
    expect(sortAndPaginateRows(withNaN, nanCols, { columnId: 'score', direction: 'asc' }).rows.map((r) => r.id)).toEqual(['3', '1', '2']);
    expect(sortAndPaginateRows(withNaN, nanCols, { columnId: 'score', direction: 'desc' }).rows.map((r) => r.id)).toEqual(['1', '3', '2']);
  });

  it('computeFloatingPosition flips on overflow, clamps viewport padding, and mirrors RTL start/end', () => {
    const flipped = computeFloatingPosition({
      anchor: { x: 100, y: 460, width: 80, height: 32 },
      floating: { width: 180, height: 120 },
      viewport: { width: 400, height: 500 },
      side: 'bottom',
      align: 'start',
      sideOffset: 8,
      collisionPadding: 8,
    });
    expect(flipped.flipped).toBe(true);
    expect(flipped.side).toBe('top');
    expect(flipped.y).toBe(332);

    const rtl = computeFloatingPosition({
      anchor: { x: 200, y: 50, width: 80, height: 30 },
      floating: { width: 160, height: 60 },
      viewport: { width: 500, height: 500 },
      side: 'bottom',
      align: 'start',
      rtl: true,
    });
    expect(rtl.x).toBe(120);
  });

  it('React SortableDataTable sorts columns and toggles row selection; Vue SSR renders cleanly', async () => {
    const rows = [
      { id: 'r1', name: 'Bravo', score: 30 },
      { id: 'r2', name: 'Alpha', score: 10 },
    ];
    const cols = [
      { id: 'name', header: 'Name', accessor: (r: typeof rows[number]) => r.name },
      { id: 'score', header: 'Score', accessor: (r: typeof rows[number]) => r.score },
    ];

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(React.createElement(SortableDataTable<typeof rows[number]>, { rows, columns: cols, selectable: true }));
    });

    const sortBtn = Array.from(container.querySelectorAll('th button')).find((b) => b.textContent?.includes('Score')) as HTMLButtonElement;
    act(() => {
      sortBtn.click();
    });
    const firstRowText = container.querySelector('tbody tr')?.textContent ?? '';
    expect(firstRowText).toContain('Alpha');
    expect(container.querySelector('th[aria-sort="ascending"]')).toBeTruthy();

    const selectAll = container.querySelector('thead input[type="checkbox"]') as HTMLInputElement;
    act(() => {
      selectAll.click();
    });
    expect(selectAll.checked).toBe(true);

    const vueHtml = await renderToString(
      createSSRApp({
        render() {
          return h(MkSortableDataTable, { rows, columns: cols as any });
        },
      })
    );
    expect(vueHtml).toContain('aria-sort="none"');
    expect(vueHtml).toContain('Alpha');

    act(() => root.unmount());
    container.remove();
  });
});
