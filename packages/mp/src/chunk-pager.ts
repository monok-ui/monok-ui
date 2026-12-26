/**
 * Pure zero-DOM ES2022 deterministic page-slice calculator for uni-app and
 * WeChat Mini-Program paginated lists and tables, matching `@monok-ui/core`.
 */

export interface MpPageSliceInput {
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export interface MpPageSliceResult {
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndexExclusive: number;
  readonly rangeStart: number;
  readonly rangeEnd: number;
}

export function computeMpPageSlice(input: MpPageSliceInput): MpPageSliceResult {
  const total = Number.isFinite(input.total) && input.total > 0 ? Math.floor(input.total) : 0;
  const pageSize =
    Number.isFinite(input.pageSize) && input.pageSize >= 1 ? Math.floor(input.pageSize) : 10;
  const totalPages = total === 0 ? 1 : Math.ceil(total / pageSize);
  const rawPage = Number.isFinite(input.page) ? Math.floor(input.page) : 1;
  const page = Math.min(totalPages, Math.max(1, rawPage));

  if (total === 0) {
    return {
      page: 1,
      pageSize,
      totalPages: 1,
      startIndex: 0,
      endIndexExclusive: 0,
      rangeStart: 0,
      rangeEnd: 0,
    };
  }
  const startIndex = (page - 1) * pageSize;
  const endIndexExclusive = Math.min(total, startIndex + pageSize);
  return {
    page,
    pageSize,
    totalPages,
    startIndex,
    endIndexExclusive,
    rangeStart: startIndex + 1,
    rangeEnd: endIndexExclusive,
  };
}
