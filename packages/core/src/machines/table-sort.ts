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
