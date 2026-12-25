'use client';

import * as React from 'react';
import {
  createSelectionMachine,
  nextSortState,
  sortAndPaginateRows,
  type SortState,
  type SortableColumnDef,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface SortableTableColumn<T> extends SortableColumnDef<T> {
  header: string;
  render?: (row: T) => React.ReactNode;
}

export interface SortableDataTableProps<T extends { id: string }> {
  rows: readonly T[];
  columns: readonly SortableTableColumn<T>[];
  pageSize?: number;
  selectable?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Enhanced sortable, paginated, multi-selectable DataTable built on
 * `@monok-ui/core/table-sort` (nulls-last, stable index tie-break) and
 * `@monok-ui/core/selection` (Shift-range + indeterminate select-all).
 */
export function SortableDataTable<T extends { id: string }>({
  rows,
  columns,
  pageSize,
  selectable = false,
  className,
  ariaLabel = 'Data table',
}: SortableDataTableProps<T>): React.ReactElement {
  const [sort, setSort] = React.useState<SortState>({ columnId: null, direction: null });
  const [page, setPage] = React.useState(1);

  const pipeline = React.useMemo(
    () => sortAndPaginateRows(rows, columns, sort, { page, pageSize }),
    [rows, columns, sort, page, pageSize]
  );

  const visibleKeys = React.useMemo(
    () => pipeline.rows.map((r) => r.id),
    [pipeline.rows]
  );
  const [selSnap, selSend] = useMachine(createSelectionMachine, {
    keys: visibleKeys,
    mode: 'multiple',
  });
  const selectAllRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = selSnap.indeterminate;
    }
  }, [selSnap.indeterminate]);

  return (
    <div data-scope="sortable-table" data-part="root" className={className}>
      <table data-scope="data-table" data-part="root" aria-label={ariaLabel}>
        <thead>
          <tr>
            {selectable ? (
              <th data-scope="data-table" data-part="th" style={{ width: 38 }}>
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  aria-label="Select all visible rows"
                  checked={selSnap.allSelected}
                  onChange={() => selSend({ type: 'TOGGLE_ALL' })}
                />
              </th>
            ) : null}
            {columns.map((col) => {
              const isSorted = sort.columnId === col.id && sort.direction !== null;
              const ariaSort = isSorted
                ? sort.direction === 'asc'
                  ? 'ascending'
                  : 'descending'
                : 'none';
              return (
                <th key={col.id} data-scope="data-table" data-part="th" aria-sort={ariaSort}>
                  <button
                    type="button"
                    onClick={() => {
                      setSort((prev) => nextSortState(prev, col.id));
                      setPage(1);
                    }}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'inherit',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                      textAlign: 'start',
                    }}
                  >
                    {col.header}
                    {isSorted ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {pipeline.rows.map((row) => {
            const checked = selSnap.selectedKeys.includes(row.id);
            return (
              <tr key={row.id} data-selected={checked ? 'true' : undefined}>
                {selectable ? (
                  <td data-scope="data-table" data-part="td">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${row.id}`}
                      checked={checked}
                      onChange={(e) => {
                        const native = e.nativeEvent as MouseEvent;
                        selSend({
                          type: 'SELECT',
                          key: row.id,
                          toggle: true,
                          extendRange: Boolean(native.shiftKey),
                        });
                      }}
                    />
                  </td>
                ) : null}
                {columns.map((col) => (
                  <td key={col.id} data-scope="data-table" data-part="td">
                    {col.render ? col.render(row) : String(col.accessor(row) ?? '—')}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {pipeline.pageCount > 1 ? (
        <div
          data-scope="sortable-table"
          data-part="pagination"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}
        >
          <span style={{ fontSize: 12, opacity: 0.72 }}>
            Page {pipeline.page} / {pipeline.pageCount} ({pipeline.totalRows} rows)
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              disabled={pipeline.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              disabled={pipeline.page >= pipeline.pageCount}
              onClick={() => setPage((p) => Math.min(pipeline.pageCount, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
