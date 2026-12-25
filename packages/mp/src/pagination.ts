export interface MpPaginationSnapshot {
  total: number;
  pageSize: number;
  page: number;
  pageCount: number;
  offset: number;
  hasPrev: boolean;
  hasNext: boolean;
  rangeLabel: string;
}

export interface MpPaginationOptions {
  total?: number;
  pageSize?: number;
  page?: number;
  onChange?: (snapshot: MpPaginationSnapshot) => void;
}

export interface MpPaginationModel {
  readonly total: number;
  readonly pageSize: number;
  readonly page: number;
  readonly pageCount: number;
  readonly offset: number;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
  readonly rangeLabel: string;
  getSnapshot(): MpPaginationSnapshot;
  subscribe(listener: (snapshot: MpPaginationSnapshot) => void): () => void;
  next(): boolean;
  prev(): boolean;
  goTo(page: number): boolean;
  setTotal(total: number): boolean;
  setPageSize(pageSize: number): boolean;
}

function normalizeNonNegativeInt(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return fallback;
  return Math.max(0, Math.trunc(raw));
}

function normalizePositiveInt(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return fallback;
  return Math.max(1, Math.trunc(raw));
}

function computePageCount(total: number, pageSize: number): number {
  if (total <= 0) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}

function clampPage(raw: number, pageCount: number): number {
  if (!Number.isFinite(raw)) return 1;
  return Math.max(1, Math.min(pageCount, Math.trunc(raw)));
}

function formatRangeLabel(total: number, offset: number, pageSize: number): string {
  if (total <= 0) return '0 of 0';
  const start = offset + 1;
  const end = Math.min(offset + pageSize, total);
  return `${start}-${end} of ${total}`;
}

/**
 * Pure zero-DOM ES2022 pagination state model for uni-app & Mini-Programs.
 * Computes `pageCount`, `offset`, `hasPrev`, `hasNext`, and `rangeLabel`
 * with safe clamping across `next()`, `prev()`, `goTo(p)`, `setTotal(t)`,
 * and `setPageSize(size)`.
 */
export function createMpPaginationModel(options: MpPaginationOptions = {}): MpPaginationModel {
  let total = normalizeNonNegativeInt(options.total, 0);
  let pageSize = normalizePositiveInt(options.pageSize, 10);
  let page = clampPage(options.page ?? 1, computePageCount(total, pageSize));
  const listeners = new Set<(snapshot: MpPaginationSnapshot) => void>();

  const buildSnapshot = (): MpPaginationSnapshot => {
    const pageCount = computePageCount(total, pageSize);
    const safePage = clampPage(page, pageCount);
    const offset = (safePage - 1) * pageSize;
    return {
      total,
      pageSize,
      page: safePage,
      pageCount,
      offset,
      hasPrev: safePage > 1,
      hasNext: safePage < pageCount,
      rangeLabel: formatRangeLabel(total, offset, pageSize),
    };
  };

  const notify = (): void => {
    const snapshot = buildSnapshot();
    options.onChange?.(snapshot);
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const model: MpPaginationModel = {
    get total() {
      return total;
    },
    get pageSize() {
      return pageSize;
    },
    get page() {
      return page;
    },
    get pageCount() {
      return computePageCount(total, pageSize);
    },
    get offset() {
      return (page - 1) * pageSize;
    },
    get hasPrev() {
      return page > 1;
    },
    get hasNext() {
      return page < computePageCount(total, pageSize);
    },
    get rangeLabel() {
      return formatRangeLabel(total, (page - 1) * pageSize, pageSize);
    },

    getSnapshot: buildSnapshot,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    goTo(targetPage) {
      if (!Number.isFinite(targetPage)) return false;
      const nextPage = clampPage(targetPage, computePageCount(total, pageSize));
      if (nextPage === page) return false;
      page = nextPage;
      notify();
      return true;
    },

    next() {
      return model.goTo(page + 1);
    },

    prev() {
      return model.goTo(page - 1);
    },

    setTotal(nextTotal) {
      const normalized = normalizeNonNegativeInt(nextTotal, total);
      const nextPage = clampPage(page, computePageCount(normalized, pageSize));
      if (normalized === total && nextPage === page) return false;
      total = normalized;
      page = nextPage;
      notify();
      return true;
    },

    setPageSize(nextPageSize) {
      const normalized = normalizePositiveInt(nextPageSize, pageSize);
      const nextPage = clampPage(page, computePageCount(total, normalized));
      if (normalized === pageSize && nextPage === page) return false;
      pageSize = normalized;
      page = nextPage;
      notify();
      return true;
    },
  };

  return model;
}
