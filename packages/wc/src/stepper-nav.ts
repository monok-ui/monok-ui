import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_STEPPER_NAV_TAG = 'mk-wc-stepper-nav';

export interface MonokStepperNavChangeDetail {
  index: number;
  id: string;
}

function parseNonNegativeInt(raw: string | number | null, fallback = 0): number {
  if (raw === null || raw === '') return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.floor(parsed);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-stepper-nav>`.
 * Non-destructive enhancer for `[data-part="step"]` buttons. Supports
 * `current-index`, optional `linear` progression guard, skips disabled buttons,
 * sets `aria-current="step"`, emits `mk-step-change` `{ index, id }`, and
 * guards disconnected `attributeChangedCallback`.
 */
export class MonokStepperNavElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['current-index', 'linear', 'disabled'];
  }

  private attached = false;
  private activeIndex = 0;
  private maxReachedIndex = 0;
  private initialized = false;
  private hostDisabledParts = new WeakSet<HTMLElement>();

  get currentIndex(): number {
    return this.activeIndex;
  }

  set currentIndex(next: number) {
    this.setAttribute('current-index', String(parseNonNegativeInt(next, 0)));
  }

  get linear(): boolean {
    return this.hasAttribute('linear') && this.getAttribute('linear') !== 'false';
  }

  set linear(next: boolean) {
    if (next) {
      this.setAttribute('linear', '');
    } else {
      this.removeAttribute('linear');
    }
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(next: boolean) {
    if (next) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }
    this.syncState(false);
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'current-index') {
      const steps = this.getSteps();
      const raw = parseNonNegativeInt(newValue, 0);
      const clamped = steps.length > 0 ? Math.min(raw, steps.length - 1) : 0;
      const changed = clamped !== this.activeIndex;
      this.activeIndex = clamped;
      if (clamped > this.maxReachedIndex) {
        this.maxReachedIndex = clamped;
      }
      this.syncState(false);
      if (changed) {
        this.emitStepChange(clamped, steps);
      }
      return;
    }
    this.syncState(false);
  }

  goTo(targetIndex: number): boolean {
    if (this.disabled) return false;
    const steps = this.getSteps();
    if (steps.length === 0) return false;
    if (!Number.isFinite(targetIndex)) return false;
    const idx = Math.floor(targetIndex);
    if (idx < 0 || idx >= steps.length) return false;

    const btn = steps[idx]!;
    if (this.isStepDisabled(btn)) return false;
    if (!this.canNavigateTo(idx, steps)) return false;
    if (idx === this.activeIndex) return false;

    this.activeIndex = idx;
    if (idx > this.maxReachedIndex) {
      this.maxReachedIndex = idx;
    }
    this.setAttribute('current-index', String(idx));
    this.syncState(false);
    this.emitStepChange(idx, steps);
    return true;
  }

  private getSteps(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="step"]')).filter(
      (el) => el.closest(MONOK_STEPPER_NAV_TAG) === this
    );
  }

  private isStepDisabled(el: HTMLElement): boolean {
    if (this.hostDisabledParts.has(el)) return false;
    return (
      ('disabled' in el && (el as HTMLButtonElement).disabled) ||
      el.getAttribute('aria-disabled') === 'true' ||
      el.hasAttribute('data-own-disabled')
    );
  }

  private findNextEnabledAfter(fromIndex: number, steps: readonly HTMLElement[]): number {
    for (let i = fromIndex + 1; i < steps.length; i += 1) {
      if (!this.isStepDisabled(steps[i]!)) {
        return i;
      }
    }
    return fromIndex;
  }

  private canNavigateTo(targetIndex: number, steps: readonly HTMLElement[]): boolean {
    if (!this.linear) return true;
    if (targetIndex <= this.maxReachedIndex) return true;
    const nextEnabled = this.findNextEnabledAfter(this.maxReachedIndex, steps);
    return targetIndex === nextEnabled;
  }

  private resolveStepId(el: HTMLElement | undefined, index: number): string {
    if (!el) return String(index);
    const dataId = el.getAttribute('data-step-id');
    if (dataId && dataId.trim().length > 0) return dataId.trim();
    if (el.id && el.id.trim().length > 0) return el.id.trim();
    return String(index);
  }

  private emitStepChange(index: number, steps: readonly HTMLElement[]): void {
    const id = this.resolveStepId(steps[index], index);
    this.dispatchEvent(
      new CustomEvent<MonokStepperNavChangeDetail>('mk-step-change', {
        bubbles: true,
        composed: true,
        detail: { index, id },
      })
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const btn = target.closest<HTMLElement>('[data-part="step"]');
    if (!btn || btn.closest(MONOK_STEPPER_NAV_TAG) !== this) return;
    if (this.isStepDisabled(btn)) return;

    const steps = this.getSteps();
    const idx = steps.indexOf(btn);
    if (idx === -1) return;

    this.goTo(idx);
  };

  private syncState(emitEvent: boolean): void {
    const steps = this.getSteps();
    const isDisabled = this.disabled;

    if (!this.initialized) {
      const raw = parseNonNegativeInt(this.getAttribute('current-index'), 0);
      this.activeIndex = steps.length > 0 ? Math.min(raw, steps.length - 1) : 0;
      this.maxReachedIndex = this.activeIndex;
      this.initialized = true;
    } else if (steps.length > 0 && this.activeIndex >= steps.length) {
      this.activeIndex = steps.length - 1;
    }

    const prevActive = this.activeIndex;

    this.setAttribute('data-scope', 'stepper-nav');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'navigation');
    }
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', 'Steps');
    }
    this.setAttribute('data-current-index', String(this.activeIndex));
    this.setAttribute('data-linear', String(this.linear));
    this.setAttribute('data-disabled', String(isDisabled));

    const maxAllowed = this.linear
      ? this.findNextEnabledAfter(this.maxReachedIndex, steps)
      : steps.length - 1;

    steps.forEach((step, idx) => {
      step.setAttribute('data-scope', 'stepper-nav');
      step.setAttribute('data-index', String(idx));

      const isCurrent = idx === this.activeIndex;
      const state = isCurrent ? 'current' : idx < this.activeIndex ? 'completed' : 'upcoming';
      step.setAttribute('data-state', state);
      step.setAttribute('data-active', String(isCurrent));

      if (isCurrent) {
        step.setAttribute('aria-current', 'step');
      } else if (step.getAttribute('aria-current') === 'step') {
        step.removeAttribute('aria-current');
      }

      const ownDisabled = this.isStepDisabled(step);
      const lockedByLinear = this.linear && idx > maxAllowed;
      const shouldDisable = isDisabled || lockedByLinear;

      if (shouldDisable) {
        if (!ownDisabled) {
          this.hostDisabledParts.add(step);
        }
        step.setAttribute('aria-disabled', 'true');
        if ('disabled' in step) {
          (step as HTMLButtonElement).disabled = true;
        }
      } else if (this.hostDisabledParts.has(step)) {
        this.hostDisabledParts.delete(step);
        step.removeAttribute('aria-disabled');
        if ('disabled' in step) {
          (step as HTMLButtonElement).disabled = false;
        }
      }

      step.setAttribute('data-locked', String(!ownDisabled && lockedByLinear));
    });

    if (emitEvent && this.activeIndex !== prevActive) {
      this.emitStepChange(this.activeIndex, steps);
    }
  }
}

export function registerMonokStepperNav(): boolean {
  return defineCustomElementOnce(MONOK_STEPPER_NAV_TAG, MonokStepperNavElement);
}
