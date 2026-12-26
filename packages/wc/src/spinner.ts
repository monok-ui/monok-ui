import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SPINNER_TAG = 'mk-wc-spinner';

export type MonokSpinnerPhase = 'idle' | 'waiting' | 'visible';

export interface MonokSpinnerVisibilityDetail {
  visible: boolean;
  phase: MonokSpinnerPhase;
}

function normalizeDelayMs(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.floor(parsed);
}

function normalizeLabel(raw: string | null): string {
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : 'Loading';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-spinner>`.
 * Delayed loading indicator matching `packages/core/src/machines/spinner.ts`:
 * - Honors `loading`, `delay-ms`, `label`, and `reduced-motion` attributes.
 * - Cancels pending delay timers immediately on `disconnectedCallback`, `loading` toggle off,
 *   and `delay-ms` changes (guarded by monotonic `opSeq`).
 * - Applies `role="status"` and `aria-live="polite"` ONLY while visible.
 * - Strictly non-destructive: never clears `innerHTML`, moves, or deletes child DOM nodes.
 */
export class MonokSpinnerElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['loading', 'delay-ms', 'label', 'reduced-motion'];
  }

  private phase: MonokSpinnerPhase = 'idle';
  private opSeq = 0;
  private delayTimer: ReturnType<typeof setTimeout> | null = null;
  private lastVisible = false;
  private autoRole = false;
  private autoAriaLive = false;
  private autoAriaHidden = false;
  private lastAutoAriaLabel: string | null = null;
  private lastAutoLabelText: string | null = null;

  get loading(): boolean {
    return this.hasAttribute('loading') && this.getAttribute('loading') !== 'false';
  }

  set loading(next: boolean) {
    if (next) {
      this.setAttribute('loading', '');
    } else {
      this.removeAttribute('loading');
    }
  }

  get delayMs(): number {
    return normalizeDelayMs(this.getAttribute('delay-ms'));
  }

  set delayMs(next: number) {
    if (!Number.isFinite(next) || next <= 0) {
      this.setAttribute('delay-ms', '0');
    } else {
      this.setAttribute('delay-ms', String(Math.floor(next)));
    }
  }

  get label(): string {
    return normalizeLabel(this.getAttribute('label'));
  }

  set label(next: string) {
    this.setAttribute('label', next);
  }

  get reducedMotion(): boolean {
    return this.hasAttribute('reduced-motion') && this.getAttribute('reduced-motion') !== 'false';
  }

  set reducedMotion(next: boolean) {
    if (next) {
      this.setAttribute('reduced-motion', '');
    } else {
      this.removeAttribute('reduced-motion');
    }
  }

  get currentPhase(): MonokSpinnerPhase {
    return this.loading ? this.phase : 'idle';
  }

  get visible(): boolean {
    return this.loading && this.phase === 'visible';
  }

  /** Whether a delay timer is currently pending (useful for lifecycle & leak checks). */
  get hasPendingTimer(): boolean {
    return this.delayTimer !== null;
  }

  connectedCallback(): void {
    this.resyncLoadingTimer(true);
    this.syncState();
    this.lastVisible = this.visible;
  }

  disconnectedCallback(): void {
    this.cancelTimer();
    this.opSeq += 1;
    if (this.phase === 'waiting') {
      this.phase = 'idle';
    }
    this.lastVisible = false;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    const prevVisible = this.lastVisible;
    if (name === 'loading' || name === 'delay-ms') {
      this.resyncLoadingTimer(name === 'delay-ms');
    }

    this.syncState();
    const nextVisible = this.visible;
    this.lastVisible = nextVisible;
    if (prevVisible !== nextVisible && this.isConnected) {
      this.dispatchEvent(
        new CustomEvent<MonokSpinnerVisibilityDetail>('mk-visibility-change', {
          bubbles: true,
          composed: true,
          detail: { visible: nextVisible, phase: this.currentPhase },
        })
      );
    }
  }

  private cancelTimer(): void {
    if (this.delayTimer !== null) {
      clearTimeout(this.delayTimer);
      this.delayTimer = null;
    }
  }

  private resyncLoadingTimer(forceRestartIfWaiting: boolean): void {
    if (!this.loading) {
      this.cancelTimer();
      this.opSeq += 1;
      this.phase = 'idle';
      return;
    }

    const delay = this.delayMs;
    if (delay === 0) {
      this.cancelTimer();
      this.opSeq += 1;
      this.phase = 'visible';
      return;
    }

    if (this.phase === 'visible') {
      this.cancelTimer();
      return;
    }

    if (this.phase === 'waiting' && !forceRestartIfWaiting && this.delayTimer !== null) {
      return;
    }

    // Cancel any existing timer and bump opSeq before scheduling a fresh timer.
    this.cancelTimer();
    const seq = ++this.opSeq;
    this.phase = 'waiting';
    this.delayTimer = setTimeout(() => {
      this.delayTimer = null;
      if (!this.isConnected || !this.loading || seq !== this.opSeq) return;
      this.phase = 'visible';
      this.lastVisible = true;
      this.syncState();
      this.dispatchEvent(
        new CustomEvent<MonokSpinnerVisibilityDetail>('mk-visibility-change', {
          bubbles: true,
          composed: true,
          detail: { visible: true, phase: 'visible' },
        })
      );
    }, delay);
  }

  private getLabelPart(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="label"]');
    return candidate && candidate.closest(MONOK_SPINNER_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const loading = this.loading;
    const phase = this.currentPhase;
    const visible = loading && phase === 'visible';
    const labelText = this.label;

    this.setAttribute('data-scope', 'spinner');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-loading', String(loading));
    this.setAttribute('data-phase', phase);
    this.setAttribute('data-visible', String(visible));
    this.setAttribute('data-reduced-motion', String(this.reducedMotion));

    if (visible) {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'status');
        this.autoRole = true;
      }
      if (!this.hasAttribute('aria-live')) {
        this.setAttribute('aria-live', 'polite');
        this.autoAriaLive = true;
      }
      if (this.autoAriaHidden && this.getAttribute('aria-hidden') === 'true') {
        this.removeAttribute('aria-hidden');
        this.autoAriaHidden = false;
      }
      if (!this.hasAttribute('aria-label') || this.getAttribute('aria-label') === this.lastAutoAriaLabel) {
        this.setAttribute('aria-label', labelText);
        this.lastAutoAriaLabel = labelText;
      }
    } else {
      if (this.autoRole && this.getAttribute('role') === 'status') {
        this.removeAttribute('role');
        this.autoRole = false;
      }
      if (this.autoAriaLive && this.getAttribute('aria-live') === 'polite') {
        this.removeAttribute('aria-live');
        this.autoAriaLive = false;
      }
      if (!this.hasAttribute('aria-hidden')) {
        this.setAttribute('aria-hidden', 'true');
        this.autoAriaHidden = true;
      }
      if (this.lastAutoAriaLabel !== null && this.getAttribute('aria-label') === this.lastAutoAriaLabel) {
        this.removeAttribute('aria-label');
        this.lastAutoAriaLabel = null;
      }
    }

    const labelPart = this.getLabelPart();
    if (
      labelPart &&
      labelPart.children.length === 0 &&
      (labelPart.textContent === '' || labelPart.textContent === this.lastAutoLabelText)
    ) {
      labelPart.textContent = labelText;
      this.lastAutoLabelText = labelText;
    }
  }
}

export function registerMonokSpinner(): boolean {
  return defineCustomElementOnce(MONOK_SPINNER_TAG, MonokSpinnerElement);
}
