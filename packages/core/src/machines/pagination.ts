import { createStoreMachine, type Machine } from '../kernel.js';

export type PaginationToken = number | 'ellipsis';

/**
 * Pure Behavior Contract `@monok/pagination@1`.
 */
export interface PaginationProps {
  page?: number;
  defaultPage?: number;
  totalItems: number;
  pageSize?: number;
  siblingCount?: number;
  onPageChange?: (page: number) => void;
}

export interface PaginationSnapshot {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  canPrev: boolean;
  canNext: boolean;
  tokens: PaginationToken[];
}

export type PaginationEvent =
  | { type: 'SET_PAGE'; page: number }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'FIRST' }
  | { type: 'LAST' };

export type PaginationMachine = Machine<PaginationSnapshot, PaginationEvent, PaginationProps>;

function buildPageTokens(current: number, total: number, siblingCount: number): PaginationToken[] {
  if (total <= 1) return [1];
  const totalNumbers = siblingCount * 2 + 5;
  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, total);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < total - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + siblingCount * 2;
    return [...Array.from({ length: leftCount }, (_, i) => i + 1), 'ellipsis', total];
  }
  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + siblingCount * 2;
    return [
      1,
      'ellipsis',
      ...Array.from({ length: rightCount }, (_, i) => total - rightCount + 1 + i),
    ];
  }
  return [
    1,
    'ellipsis',
    ...Array.from({ length: rightSibling - leftSibling + 1 }, (_, i) => leftSibling + i),
    'ellipsis',
    total,
  ];
}

interface PaginationInternalState {
  page: number;
  cachedKey: string;
  cachedTokens: PaginationToken[];
}

export function createPaginationMachine(initialProps: PaginationProps): PaginationMachine {
  const project = (internal: PaginationInternalState, props: PaginationProps): PaginationSnapshot => {
    const rawPageSize = props.pageSize ?? 10;
    const pageSize = Number.isFinite(rawPageSize) ? Math.max(1, rawPageSize) : 10;
    const totalItems = Number.isFinite(props.totalItems) ? Math.max(0, props.totalItems) : 0;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const rawPage = props.page !== undefined ? props.page : internal.page;
    const safeRawPage = Number.isFinite(rawPage) ? rawPage : 1;
    const page = Math.min(totalPages, Math.max(1, Math.floor(safeRawPage)));
    const rawSibling = props.siblingCount ?? 1;
    const siblingCount = Number.isFinite(rawSibling) ? Math.max(0, Math.floor(rawSibling)) : 1;
    const cachedKey = `${page}:${totalPages}:${siblingCount}`;
    if (internal.cachedKey !== cachedKey) {
      internal.cachedKey = cachedKey;
      internal.cachedTokens = buildPageTokens(page, totalPages, siblingCount);
    }
    return {
      page,
      totalPages,
      totalItems,
      pageSize,
      canPrev: page > 1,
      canNext: page < totalPages,
      tokens: internal.cachedTokens,
    };
  };

  return createStoreMachine<
    PaginationInternalState,
    PaginationEvent,
    PaginationProps,
    PaginationSnapshot
  >({
    initialProps,
    initialState: {
      page: Number.isFinite(initialProps.page ?? initialProps.defaultPage ?? 1)
        ? (initialProps.page ?? initialProps.defaultPage ?? 1)
        : 1,
      cachedKey: '',
      cachedTokens: [],
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.page === undefined || !Number.isFinite(next.page) || next.page === state.page) return state;
      return { ...state, page: next.page };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      let nextPage = snap.page;

      if (event.type === 'SET_PAGE') nextPage = Number.isFinite(event.page) ? event.page : snap.page;
      else if (event.type === 'NEXT') nextPage = snap.page + 1;
      else if (event.type === 'PREV') nextPage = snap.page - 1;
      else if (event.type === 'FIRST') nextPage = 1;
      else if (event.type === 'LAST') nextPage = snap.totalPages;

      const clamped = Math.min(snap.totalPages, Math.max(1, Math.floor(nextPage)));
      if (clamped === snap.page) return state;
      effects.defer(() => props.onPageChange?.(clamped));
      return props.page !== undefined ? state : { ...state, page: clamped };
    },
  });
}
