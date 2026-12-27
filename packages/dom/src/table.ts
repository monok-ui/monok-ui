/**
 * Browser markup and accessibility contracts for the Table component, written once for every web
 * framework. Pure and SSR-safe: no `window`, no `document`, and no random ids.
 */
import {
  nextSortState,
  sortAndPaginateRows,
  type SortDirection,
  type SortState,
} from '@monok-ui/core';
import { formatNumber } from './navigation.js';
import type { DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

export type TableAlign = 'start' | 'center' | 'end';

export interface TableColumnSpec<T> {
  id: string;
  accessor?: (row: T) => string | number | boolean | null | undefined;
  align?: TableAlign;
  sortable?: boolean;
}

export interface TableSelectionState {
  allSelected: boolean;
  someSelected: boolean;
  headerChecked: boolean | 'indeterminate';
  selectedSet: Set<string>;
}

/** Computes header checkbox state and quick lookup set for the visible rows. */
export function computeTableSelection(
  rowKeys: readonly string[],
  selectedKeys: readonly string[]
): TableSelectionState {
  const selectedSet = new Set(selectedKeys);
  if (rowKeys.length === 0) {
    return { allSelected: false, someSelected: false, headerChecked: false, selectedSet };
  }
  let selectedCount = 0;
  for (const key of rowKeys) {
    if (selectedSet.has(key)) selectedCount += 1;
  }
  const allSelected = selectedCount === rowKeys.length;
  const someSelected = selectedCount > 0 && !allSelected;
  return {
    allSelected,
    someSelected,
    headerChecked: allSelected ? true : someSelected ? 'indeterminate' : false,
    selectedSet,
  };
}

/** Toggles selection for all rows currently shown in the table. */
export function toggleAllTableRows(
  rowKeys: readonly string[],
  selectedKeys: readonly string[],
  nextChecked: boolean
): string[] {
  const visible = new Set(rowKeys);
  const kept = selectedKeys.filter((key) => !visible.has(key));
  return nextChecked ? [...kept, ...rowKeys] : kept;
}

/** Toggles selection for a single row key. */
export function toggleTableRow(
  selectedKeys: readonly string[],
  key: string,
  nextChecked: boolean
): string[] {
  if (nextChecked) {
    return selectedKeys.includes(key) ? [...selectedKeys] : [...selectedKeys, key];
  }
  return selectedKeys.filter((entry) => entry !== key);
}

export function sortAriaValue(direction: SortDirection): 'ascending' | 'descending' | 'none' {
  if (direction === 'asc') return 'ascending';
  if (direction === 'desc') return 'descending';
  return 'none';
}

export interface TableView<T> {
  columns: readonly TableColumnSpec<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  sort: SortState;
  onSortChange?: (next: SortState) => void;
  selectable: boolean;
  selectedKeys: readonly string[];
  hasCaption: boolean;
  scrollRegionLabel: string;
  selectAllLabel: string;
  selectRowLabel: (formattedRowNumber: string) => string;
  loading?: boolean;
  locale: string;
}

export interface TableParts<T> {
  container: DomPartProps;
  table: DomPartProps;
  caption: DomPartProps;
  thead: DomPartProps;
  tbody: DomPartProps;
  headerRow: DomPartProps;
  selectionHeaderCell: DomPartProps;
  selectionCell: DomPartProps;
  statusCell: DomPartProps;
  loading: DomPartProps;
  empty: DomPartProps;
  sortedRows: Array<{ row: T; key: string; index: number }>;
  selection: TableSelectionState;
  selectAllDisabled: boolean;
  columnCount: number;
  getHeaderCell: (column: TableColumnSpec<T>) => DomPartProps;
  getSortButton: (column: TableColumnSpec<T>) => DomPartProps;
  getSortIndicator: (column: TableColumnSpec<T>) => DomPartProps;
  getSortDirection: (column: TableColumnSpec<T>) => SortDirection;
  getRow: (key: string, selected: boolean) => DomPartProps;
  getCell: (column: TableColumnSpec<T>) => DomPartProps;
  getRowSelectLabel: (index: number) => string;
  formatValue: (value: string | number | boolean | null | undefined) => string;
}

export function connectTable<T>(id: string, view: TableView<T>): TableParts<T> {
  const captionId = `${id}-caption`;
  const sortableCols = view.columns
    .filter((col): col is TableColumnSpec<T> & { accessor: NonNullable<TableColumnSpec<T>['accessor']> } =>
      Boolean(col.sortable && col.accessor)
    )
    .map((col) => ({ id: col.id, accessor: (entry: { row: T }) => col.accessor(entry.row) }));

  // Keys come before sorting, so a key made from the index stays with its row.
  const keyed = view.rows.map((row, index) => ({ row, key: view.rowKey(row, index) }));
  const sorted = view.sort.columnId && view.sort.direction
    ? sortAndPaginateRows(keyed, sortableCols, view.sort).rows
    : keyed;
  const sortedRows = sorted.map((entry, index) => ({ ...entry, index }));

  const rowKeys = sortedRows.map((entry) => entry.key);
  const selection = computeTableSelection(rowKeys, view.selectedKeys);
  const columnCount = Math.max(1, view.columns.length + (view.selectable ? 1 : 0));

  const getSortDirection = (column: TableColumnSpec<T>): SortDirection =>
    column.sortable && view.sort.columnId === column.id ? view.sort.direction : null;

  return {
    container: part('table', 'container', {
      role: 'region',
      tabindex: 0,
      'aria-labelledby': view.hasCaption ? captionId : undefined,
      'aria-label': view.hasCaption ? undefined : view.scrollRegionLabel,
    }),
    table: part('table', 'root', {
      'aria-busy': flag(view.loading),
    }),
    caption: part('table', 'caption', {
      id: captionId,
    }),
    thead: part('table', 'head'),
    tbody: part('table', 'body'),
    headerRow: part('table', 'row'),
    selectionHeaderCell: part('table', 'selection-cell', {
      scope: 'col',
    }),
    selectionCell: part('table', 'selection-cell'),
    statusCell: part('table', 'status-cell', {
      colspan: columnCount,
    }),
    loading: part('table', 'loading'),
    empty: part('table', 'empty'),
    sortedRows,
    selection,
    selectAllDisabled: Boolean(view.loading) || sortedRows.length === 0,
    columnCount,
    getHeaderCell(column) {
      return part('table', 'header-cell', {
        scope: 'col',
        // Only sortable columns expose aria-sort.
        'aria-sort': column.sortable ? sortAriaValue(getSortDirection(column)) : undefined,
        'data-align': column.align ?? 'start',
        'data-sortable': flag(column.sortable),
      });
    },
    getSortButton(column) {
      const direction = getSortDirection(column);
      return {
        attrs: {
          type: 'button',
          'data-scope': 'table',
          'data-part': 'sort-button',
          'data-direction': direction ?? undefined,
        },
        events: {
          click: () => {
            if (!column.sortable) return;
            view.onSortChange?.(nextSortState(view.sort, column.id));
          },
        },
      };
    },
    getSortIndicator(column) {
      const direction = getSortDirection(column);
      return part('table', 'sort-indicator', {
        'aria-hidden': 'true',
        'data-direction': direction ?? 'none',
      });
    },
    getSortDirection,
    getRow(_key, selected) {
      return part('table', 'row', {
        'data-selected': flag(selected),
      });
    },
    getCell(column) {
      return part('table', 'cell', {
        'data-align': column.align ?? 'start',
      });
    },
    getRowSelectLabel(index) {
      return view.selectRowLabel(formatNumber(index + 1, view.locale));
    },
    formatValue(value) {
      if (value === null || value === undefined) return '';
      if (typeof value === 'number') return formatNumber(value, view.locale);
      return String(value);
    },
  };
}
