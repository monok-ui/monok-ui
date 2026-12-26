import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_QUEUE_STATUS_TAG = 'mk-wc-queue-status';

function parseNonNegativeInt(raw: string | number | null): number | null {
  if (raw === null || raw === '') return null;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.trunc(parsed));
}

function clampCount(raw: number | null, total: number | null): number {
  const safe = raw ?? 0;
  if (total !== null) {
    return Math.min(total, safe);
  }
  return safe;
}

/**
 * Formats a concise human-readable queue status summary.
 */
export function formatMonokQueueStatus(completed: number, total: number, failed = 0): string {
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0;
  const safeCompleted = Number.isFinite(completed)
    ? Math.max(0, safeTotal > 0 ? Math.min(safeTotal, Math.trunc(completed)) : Math.trunc(completed))
    : 0;
  const safeFailed = Number.isFinite(failed)
    ? Math.max(0, safeTotal > 0 ? Math.min(safeTotal, Math.trunc(failed)) : Math.trunc(failed))
    : 0;
  const base = `${safeCompleted}/${safeTotal} completed`;
  return safeFailed > 0 ? `${base} · ${safeFailed} failed` : base;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-queue-status>`.
 * Attributes:
 * - `completed`: non-negative integer count of completed items (clamped to `[0, total]` when `total` is set)
 * - `total`: non-negative integer total item count
 * - `failed`: non-negative integer count of failed items (clamped to `[0, total]` when `total` is set)
 *
 * Non-destructive invariants:
 * - Sets `role="status"` (unless hand-authored) and `data-has-failures="true|false"`.
 * - Updates `textContent` inside an empty `[data-part="label"]` child or empty host.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokQueueStatusElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['completed', 'total', 'failed'];
  }

  get total(): number {
    return parseNonNegativeInt(this.getAttribute('total')) ?? 0;
  }

  set total(next: number) {
    this.setAttribute('total', String(parseNonNegativeInt(next) ?? 0));
  }

  get completed(): number {
    const rawTotal = parseNonNegativeInt(this.getAttribute('total'));
    const rawCompleted = parseNonNegativeInt(this.getAttribute('completed'));
    return clampCount(rawCompleted, rawTotal);
  }

  set completed(next: number) {
    this.setAttribute('completed', String(parseNonNegativeInt(next) ?? 0));
  }

  get failed(): number {
    const rawTotal = parseNonNegativeInt(this.getAttribute('total'));
    const rawFailed = parseNonNegativeInt(this.getAttribute('failed'));
    return clampCount(rawFailed, rawTotal);
  }

  set failed(next: number) {
    this.setAttribute('failed', String(parseNonNegativeInt(next) ?? 0));
  }

  get hasFailures(): boolean {
    return this.failed > 0;
  }

  get label(): string {
    return formatMonokQueueStatus(this.completed, this.total, this.failed);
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
    return candidate && candidate.closest(MONOK_QUEUE_STATUS_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const rawTotal = parseNonNegativeInt(this.getAttribute('total'));
    const total = rawTotal ?? 0;
    const completed = clampCount(parseNonNegativeInt(this.getAttribute('completed')), rawTotal);
    const failed = clampCount(parseNonNegativeInt(this.getAttribute('failed')), rawTotal);
    const hasFailures = failed > 0;
    const summary = formatMonokQueueStatus(completed, total, failed);

    this.setAttribute('data-scope', 'queue-status');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }
    this.setAttribute('data-completed', String(completed));
    this.setAttribute('data-total', String(total));
    this.setAttribute('data-failed', String(failed));
    this.setAttribute('data-has-failures', hasFailures ? 'true' : 'false');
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

export function registerMonokQueueStatus(): boolean {
  return defineCustomElementOnce(MONOK_QUEUE_STATUS_TAG, MonokQueueStatusElement);
}
