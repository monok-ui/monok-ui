import { formatNumber } from './i18n.js';

export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  columnId: string | null;
  direction: SortDirection;
}

export interface SortableColumnDef<T> {
  id: string;
  accessor: (row: T) => string | number | boolean | null | undefined;
}

/**
 * Cycles sort state cleanly: null -> asc -> desc -> null (or resets when switching columns).
 */
export function nextSortState(current: SortState, columnId: string): SortState {
  if (current.columnId !== columnId) {
    return { columnId, direction: 'asc' };
  }
  if (current.direction === 'asc') return { columnId, direction: 'desc' };
  if (current.direction === 'desc') return { columnId: null, direction: null };
  return { columnId, direction: 'asc' };
}

function compareSortValues(
  a: string | number | boolean | null | undefined,
  b: string | number | boolean | null | undefined,
  direction: 'asc' | 'desc'
): number {
  const aNull = a === null || a === undefined || (typeof a === 'number' && Number.isNaN(a));
  const bNull = b === null || b === undefined || (typeof b === 'number' && Number.isNaN(b));
  // Nulls and NaN always sort last regardless of sort direction
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  let cmp = 0;
  if (typeof a === 'number' && typeof b === 'number') {
    cmp = a - b;
  } else if (typeof a === 'boolean' && typeof b === 'boolean') {
    cmp = a === b ? 0 : a ? 1 : -1;
  } else {
    cmp = String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  }
  return direction === 'asc' ? cmp : -cmp;
}

export interface TablePipelineResult<T> {
  rows: T[];
  totalRows: number;
  page: number;
  pageCount: number;
}

/**
 * Pure zero-DOM stable sort + pagination pipeline usable across Web, RN, and Mini-Programs.
 */
export function sortAndPaginateRows<T>(
  rows: readonly T[],
  columns: readonly SortableColumnDef<T>[],
  sort: SortState,
  options: { page?: number; pageSize?: number } = {}
): TablePipelineResult<T> {
  const col = sort.columnId && sort.direction ? columns.find((c) => c.id === sort.columnId) : undefined;
  const indexed = rows.map((row, idx) => ({ row, idx }));

  if (col && sort.direction) {
    const dir = sort.direction;
    indexed.sort((left, right) => {
      const cmp = compareSortValues(col.accessor(left.row), col.accessor(right.row), dir);
      return cmp !== 0 ? cmp : left.idx - right.idx;
    });
  }

  const sorted = indexed.map((entry) => entry.row);
  const totalRows = sorted.length;
  const pageSize =
    options.pageSize !== undefined && Number.isFinite(options.pageSize) && options.pageSize > 0
      ? Math.floor(options.pageSize)
      : totalRows || 1;
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(pageCount, Math.max(1, Math.floor(options.page ?? 1)));
  const start = (safePage - 1) * pageSize;

  return {
    rows: sorted.slice(start, start + pageSize),
    totalRows,
    page: safePage,
    pageCount,
  };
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

export interface KeyedTableRow<T> {
  row: T;
  key: string;
  /** Place in the sorted table. */
  index: number;
}

/** Rows in the order they are shown, each with its key. */
export function arrangeTableRows<T>(
  rows: readonly T[],
  columns: ReadonlyArray<{ id: string; sortable?: boolean; accessor?: SortableColumnDef<T>['accessor'] }>,
  rowKey: (row: T, index: number) => string,
  sort: SortState
): Array<KeyedTableRow<T>> {
  // Keys come before sorting, so a key made from the index stays with its row.
  const keyed = rows.map((row, index) => ({ row, key: rowKey(row, index) }));
  const sortable = columns.flatMap(({ id, sortable: on, accessor }) =>
    on && accessor ? [{ id, accessor: (entry: { row: T }) => accessor(entry.row) }] : []
  );
  const sorted = sort.columnId && sort.direction ? sortAndPaginateRows(keyed, sortable, sort).rows : keyed;
  return sorted.map((entry, index) => ({ ...entry, index }));
}

/** Text of a cell that has no renderer of its own. */
export function formatTableValue(value: string | number | boolean | null | undefined, locale: string): string {
  if (value === null || value === undefined) return '';
  return typeof value === 'number' ? formatNumber(value, locale) : String(value);
}

/** `aria-sort` of a column that can be sorted. */
export function sortAriaValue(direction: SortDirection): 'ascending' | 'descending' | 'none' {
  if (direction === 'asc') return 'ascending';
  if (direction === 'desc') return 'descending';
  return 'none';
}
