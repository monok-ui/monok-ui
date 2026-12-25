import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_STEPS_BAR_TAG = 'mk-wc-steps-bar';

export type MonokStepsBarState = 'done' | 'active' | 'pending';

function parseStepIndex(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-steps-bar>`.
 * Non-destructively syncs `data-state="done|active|pending"` and
 * `aria-current="step"` across owned `[data-part="step"]` elements based on
 * the zero-indexed `current` attribute without replacing child DOM nodes.
 */
export class MonokStepsBarElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['current'];
  }

  get current(): number {
    return this.clampIndex(parseStepIndex(this.getAttribute('current')));
  }

  set current(next: number) {
    if (!Number.isFinite(next)) return;
    const raw = Math.trunc(next);
    if (!this.isConnected) {
      this.setAttribute('current', String(raw));
      return;
    }
    this.setAttribute('current', String(this.clampIndex(raw)));
  }

  get count(): number {
    return this.getSteps().length;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync step states and ARIA attributes after dynamic child updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getSteps(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="step"]')).filter(
      (el) => el.closest(MONOK_STEPS_BAR_TAG) === this
    );
  }

  private clampIndex(raw: number): number {
    const total = this.getSteps().length;
    if (total === 0) return 0;
    return Math.max(0, Math.min(total - 1, raw));
  }

  private syncState(): void {
    const steps = this.getSteps();
    const activeIndex = steps.length === 0 ? 0 : Math.max(0, Math.min(steps.length - 1, parseStepIndex(this.getAttribute('current'))));

    this.setAttribute('data-scope', 'steps-bar');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'list');
    }
    this.setAttribute('data-current', String(activeIndex));
    this.setAttribute('data-count', String(steps.length));

    steps.forEach((stepEl, idx) => {
      const state: MonokStepsBarState =
        idx < activeIndex ? 'done' : idx === activeIndex ? 'active' : 'pending';
      stepEl.setAttribute('data-scope', 'steps-bar');
      stepEl.setAttribute('data-index', String(idx));
      if (!stepEl.hasAttribute('role')) {
        stepEl.setAttribute('role', 'listitem');
      }
      stepEl.setAttribute('data-state', state);
      if (state === 'active') {
        stepEl.setAttribute('aria-current', 'step');
      } else if (stepEl.getAttribute('aria-current') === 'step') {
        stepEl.removeAttribute('aria-current');
      }
    });
  }
}

export function registerMonokStepsBar(): boolean {
  return defineCustomElementOnce(MONOK_STEPS_BAR_TAG, MonokStepsBarElement);
}
