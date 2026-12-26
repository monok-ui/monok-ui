import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_STICKY_HEADER_TAG = 'mk-wc-sticky-header';

export interface MonokStickyHeaderElevatedDetail {
  elevated: boolean;
}

function parseNonNegativeNumber(raw: string | number | null, fallback: number): number {
  if (raw === null || raw === '') return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-sticky-header>`.
 * Non-destructive enhancer applying asymmetric scroll hysteresis:
 * enters elevated state when `scroll-top >= enter-px` (default `16`) and
 * exits elevated state only when `scroll-top <= exit-px` (default `8`).
 * Sets `data-elevated="true|false"`, emits `mk-elevated-change` `{ elevated }`,
 * and guards disconnected `attributeChangedCallback`.
 */
export class MonokStickyHeaderElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['enter-px', 'exit-px', 'scroll-top'];
  }

  private attached = false;
  private isElevated = false;

  get enterPx(): number {
    return parseNonNegativeNumber(this.getAttribute('enter-px'), 16);
  }

  set enterPx(next: number) {
    this.setAttribute('enter-px', String(parseNonNegativeNumber(next, 16)));
  }

  get exitPx(): number {
    const enter = this.enterPx;
    const raw = parseNonNegativeNumber(this.getAttribute('exit-px'), 8);
    return Math.min(raw, enter);
  }

  set exitPx(next: number) {
    this.setAttribute('exit-px', String(parseNonNegativeNumber(next, 8)));
  }

  get scrollTop(): number {
    return parseNonNegativeNumber(this.getAttribute('scroll-top'), 0);
  }

  set scrollTop(next: number) {
    this.setAttribute('scroll-top', String(parseNonNegativeNumber(next, 0)));
  }

  get elevated(): boolean {
    return this.isElevated;
  }

  connectedCallback(): void {
    this.attached = true;
    this.syncState(false);
  }

  disconnectedCallback(): void {
    this.attached = false;
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState(true);
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState(true);
  }

  private resolveElevated(): boolean {
    const scrollTop = this.scrollTop;
    const enterPx = this.enterPx;
    const exitPx = this.exitPx;

    if (!this.isElevated && scrollTop >= enterPx) {
      return true;
    }
    if (this.isElevated && scrollTop <= exitPx) {
      return false;
    }
    return this.isElevated;
  }

  private syncState(emitEvent: boolean): void {
    if (!this.attached && !this.isConnected) return;

    const prev = this.isElevated;
    const next = this.resolveElevated();
    this.isElevated = next;

    this.setAttribute('data-scope', 'sticky-header');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-elevated', String(next));
    this.setAttribute('data-state', next ? 'elevated' : 'resting');
    this.setAttribute('data-enter-px', String(this.enterPx));
    this.setAttribute('data-exit-px', String(this.exitPx));
    this.setAttribute('data-scroll-top', String(this.scrollTop));

    if (emitEvent && next !== prev) {
      this.dispatchEvent(
        new CustomEvent<MonokStickyHeaderElevatedDetail>('mk-elevated-change', {
          bubbles: true,
          composed: true,
          detail: { elevated: next },
        })
      );
    }
  }
}

export function registerMonokStickyHeader(): boolean {
  return defineCustomElementOnce(MONOK_STICKY_HEADER_TAG, MonokStickyHeaderElement);
}
