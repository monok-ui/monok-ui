import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_PAGE_SLICE_TAG = 'mk-wc-page-slice';

export interface MonokPageSliceInput {
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export interface MonokPageSliceResult {
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndexExclusive: number;
  readonly rangeStart: number;
  readonly rangeEnd: number;
}

/**
 * Pure zero-DOM deterministic page-slice calculator matching `packages/core/src/machines/chunk-pager.ts`.
 */
export function computeMonokPageSlice(input: MonokPageSliceInput): MonokPageSliceResult {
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

/**
 * Formats a page slice summary such as `"11–20 of 42"` or `"0 of 0"`.
 */
export function formatMonokPageSlice(input: MonokPageSliceInput): string {
  const safeTotal =
    Number.isFinite(input.total) && input.total > 0 ? Math.floor(input.total) : 0;
  const slice = computeMonokPageSlice(input);
  if (safeTotal === 0) return '0 of 0';
  return `${slice.rangeStart}–${slice.rangeEnd} of ${safeTotal}`;
}

function parseTotal(raw: string | number | null): number {
  if (raw === null || raw === '') return 0;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

function parsePageSize(raw: string | number | null): number {
  if (raw === null || raw === '') return 10;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 10;
}

function parseRawPage(raw: string | number | null): number {
  if (raw === null || raw === '') return 1;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) ? Math.floor(parsed) : 1;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-page-slice>`.
 * Attributes:
 * - `total`: non-negative integer total item count (default `0`)
 * - `page`: 1-based page index clamped to `[1, totalPages]` (default `1`)
 * - `page-size`: positive integer items per page (default `10`)
 *
 * Non-destructive invariants:
 * - Sets `role="status"` unless a hand-authored `role` attribute is already present.
 * - Updates `textContent` only inside an empty `[data-part="label"]` child or empty host.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokPageSliceElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['total', 'page', 'page-size'];
  }

  get total(): number {
    return parseTotal(this.getAttribute('total'));
  }

  set total(next: number) {
    this.setAttribute('total', String(parseTotal(next)));
  }

  get pageSize(): number {
    return parsePageSize(this.getAttribute('page-size'));
  }

  set pageSize(next: number) {
    this.setAttribute('page-size', String(parsePageSize(next)));
  }

  get page(): number {
    return this.slice.page;
  }

  set page(next: number) {
    this.setAttribute('page', String(parseRawPage(next)));
  }

  get slice(): MonokPageSliceResult {
    return computeMonokPageSlice({
      total: parseTotal(this.getAttribute('total')),
      page: parseRawPage(this.getAttribute('page')),
      pageSize: parsePageSize(this.getAttribute('page-size')),
    });
  }

  get label(): string {
    return formatMonokPageSlice({
      total: parseTotal(this.getAttribute('total')),
      page: parseRawPage(this.getAttribute('page')),
      pageSize: parsePageSize(this.getAttribute('page-size')),
    });
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getLabelTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="label"]');
    return candidate && candidate.closest(MONOK_PAGE_SLICE_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const total = parseTotal(this.getAttribute('total'));
    const rawPage = parseRawPage(this.getAttribute('page'));
    const pageSize = parsePageSize(this.getAttribute('page-size'));
    const slice = computeMonokPageSlice({ total, page: rawPage, pageSize });
    const summary = total === 0 ? '0 of 0' : `${slice.rangeStart}–${slice.rangeEnd} of ${total}`;

    this.setAttribute('data-scope', 'page-slice');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }
    this.setAttribute('data-total', String(total));
    this.setAttribute('data-page', String(slice.page));
    this.setAttribute('data-page-size', String(slice.pageSize));
    this.setAttribute('data-total-pages', String(slice.totalPages));
    this.setAttribute('data-range-start', String(slice.rangeStart));
    this.setAttribute('data-range-end', String(slice.rangeEnd));
    this.setAttribute('data-empty', total === 0 ? 'true' : 'false');
    this.setAttribute('data-label', summary);
    this.style.fontVariantNumeric = 'tabular-nums';

    const labelTarget = this.getLabelTarget();
    if (labelTarget) {
      if (labelTarget.children.length === 0) {
        labelTarget.textContent = summary;
      }
      return;
    }

    if (this.children.length === 0) {
      this.textContent = summary;
    }
  }
}

export function registerMonokPageSlice(): boolean {
  return defineCustomElementOnce(MONOK_PAGE_SLICE_TAG, MonokPageSliceElement);
}
