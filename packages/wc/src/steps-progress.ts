import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_STEPS_PROGRESS_TAG = 'mk-wc-steps-progress';

export type MonokStepsProgressItemState = 'done' | 'current' | 'upcoming';

export interface MonokStepsProgressStepChangeDetail {
  step: number;
}

function parsePositiveCount(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.floor(parsed);
}

function parseStepNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return null;
  return Math.floor(parsed);
}

function clampStep(step: number, count: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, count - 1), Math.max(0, Math.floor(step)));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-steps-progress>`.
 * Non-destructive enhancer for `[data-part="bar"]`, `[data-part="fill"]`, and
 * `[data-part="item"]` children. Supports `step`, `count`, and `linear`. Exposes
 * `next()`, `prev()`, `goTo(step)`, and `reset()`. Syncs `role="progressbar"`
 * with `aria-valuenow`, logical `inlineSize` on fill, and
 * `data-state="done|current|upcoming"` on items. Emits `mk-step-change` `{ step }`
 * and `mk-complete`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokStepsProgressElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['step', 'count', 'linear'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private currentStep = 0;
  private maxReached = 0;
  private completed = false;

  get count(): number {
    const explicit = parsePositiveCount(this.getAttribute('count'));
    if (explicit !== null) return explicit;
    const itemCount = this.getItems().length;
    return itemCount > 0 ? itemCount : 1;
  }

  set count(next: number) {
    if (!Number.isFinite(next) || next <= 0) return;
    this.setAttribute('count', String(Math.floor(next)));
  }

  get step(): number {
    if (!this.initialized && !this.isConnected) {
      const parsed = parseStepNumber(this.getAttribute('step'));
      return clampStep(parsed ?? 0, this.count);
    }
    return clampStep(this.currentStep, this.count);
  }

  set step(next: number) {
    if (!Number.isFinite(next)) return;
    const clamped = clampStep(next, this.count);
    this.currentStep = clamped;
    this.maxReached = Math.max(this.maxReached, clamped);
    this.completed = false;
    this.reflectAttr('step', String(clamped));
    if (this.isConnected) {
      this.syncState();
    }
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

  get percent(): number {
    const total = this.count;
    if (this.completed) return 100;
    if (total <= 1) return 0;
    return Math.round((clampStep(this.currentStep, total) / (total - 1)) * 100);
  }

  get isCompleted(): boolean {
    return this.completed;
  }

  get hasPrevStep(): boolean {
    return this.step > 0;
  }

  get hasNextStep(): boolean {
    return this.step < this.count - 1;
  }

  connectedCallback(): void {
    if (!this.initialized) {
      const total = this.count;
      const start = clampStep(parseStepNumber(this.getAttribute('step')) ?? 0, total);
      this.currentStep = start;
      this.maxReached = start;
      this.completed = false;
      this.initialized = true;
    }

    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }

    this.syncState();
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
    if (this.reflecting) return;

    if (name === 'step') {
      const parsed = parseStepNumber(newValue);
      if (parsed !== null) {
        const clamped = clampStep(parsed, this.count);
        this.currentStep = clamped;
        this.maxReached = Math.max(this.maxReached, clamped);
        this.completed = false;
      }
    } else if (name === 'count') {
      const total = this.count;
      this.currentStep = clampStep(this.currentStep, total);
      this.maxReached = clampStep(this.maxReached, total);
    }

    this.syncState();
  }

  next(): boolean {
    const total = this.count;
    if (this.currentStep >= total - 1) {
      if (this.completed) return false;
      this.completed = true;
      if (this.isConnected) {
        this.syncState();
      }
      this.dispatchEvent(
        new CustomEvent<MonokStepsProgressStepChangeDetail>('mk-complete', {
          bubbles: true,
          composed: true,
          detail: { step: this.currentStep },
        })
      );
      return true;
    }

    const nextStep = this.currentStep + 1;
    this.currentStep = nextStep;
    this.maxReached = Math.max(this.maxReached, nextStep);
    this.completed = false;
    this.reflectAttr('step', String(nextStep));
    if (this.isConnected) {
      this.syncState();
    }
    this.dispatchEvent(
      new CustomEvent<MonokStepsProgressStepChangeDetail>('mk-step-change', {
        bubbles: true,
        composed: true,
        detail: { step: nextStep },
      })
    );
    return true;
  }

  prev(): boolean {
    if (this.currentStep <= 0) return false;
    const prevStep = this.currentStep - 1;
    this.currentStep = prevStep;
    this.completed = false;
    this.reflectAttr('step', String(prevStep));
    if (this.isConnected) {
      this.syncState();
    }
    this.dispatchEvent(
      new CustomEvent<MonokStepsProgressStepChangeDetail>('mk-step-change', {
        bubbles: true,
        composed: true,
        detail: { step: prevStep },
      })
    );
    return true;
  }

  goTo(step: number): boolean {
    if (!Number.isFinite(step)) return false;
    const target = clampStep(step, this.count);
    if (this.linear && target > this.maxReached + 1) return false;
    if (target === this.currentStep && !this.completed) return false;

    const changed = target !== this.currentStep;
    this.currentStep = target;
    this.maxReached = Math.max(this.maxReached, target);
    this.completed = false;
    this.reflectAttr('step', String(target));
    if (this.isConnected) {
      this.syncState();
    }
    if (changed) {
      this.dispatchEvent(
        new CustomEvent<MonokStepsProgressStepChangeDetail>('mk-step-change', {
          bubbles: true,
          composed: true,
          detail: { step: target },
        })
      );
    }
    return true;
  }

  reset(): void {
    this.currentStep = 0;
    this.maxReached = 0;
    this.completed = false;
    this.reflectAttr('step', '0');
    if (this.isConnected) {
      this.syncState();
    }
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private reflectAttr(name: string, value: string): void {
    this.reflecting = true;
    try {
      if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private getBar(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="bar"]');
    return el && el.closest(MONOK_STEPS_PROGRESS_TAG) === this ? el : null;
  }

  private getFill(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="fill"]');
    return el && el.closest(MONOK_STEPS_PROGRESS_TAG) === this ? el : null;
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_STEPS_PROGRESS_TAG) === this
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_STEPS_PROGRESS_TAG) !== this) return;
    const idx = this.getItems().indexOf(item);
    if (idx < 0) return;
    this.goTo(idx);
  };

  private syncState(): void {
    const total = this.count;
    const step = clampStep(this.currentStep, total);
    const percent = this.percent;
    const bar = this.getBar();
    const fill = this.getFill();
    const items = this.getItems();

    this.setAttribute('data-scope', 'steps-progress');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-step', String(step));
    this.setAttribute('data-count', String(total));
    this.setAttribute('data-percent', String(percent));
    this.setAttribute('data-linear', String(this.linear));
    this.setAttribute('data-completed', String(this.completed));

    const progressEl = bar ?? this;
    if (!progressEl.hasAttribute('role')) {
      progressEl.setAttribute('role', 'progressbar');
    }
    progressEl.setAttribute('aria-valuemin', '0');
    progressEl.setAttribute('aria-valuemax', String(Math.max(0, total - 1)));
    progressEl.setAttribute('aria-valuenow', String(step));
    progressEl.setAttribute(
      'aria-valuetext',
      this.completed ? `Completed ${total} of ${total}` : `Step ${step + 1} of ${total}`
    );

    if (fill) {
      fill.setAttribute('data-scope', 'steps-progress');
      fill.style.inlineSize = `${percent}%`;
    }

    items.forEach((item, idx) => {
      const state: MonokStepsProgressItemState =
        this.completed || idx < step ? 'done' : idx === step ? 'current' : 'upcoming';
      item.setAttribute('data-scope', 'steps-progress');
      item.setAttribute('data-index', String(idx));
      item.setAttribute('data-state', state);
      if (state === 'current') {
        item.setAttribute('aria-current', 'step');
      } else if (item.getAttribute('aria-current') === 'step') {
        item.removeAttribute('aria-current');
      }
    });
  }
}

export function registerMonokStepsProgress(): boolean {
  return defineCustomElementOnce(MONOK_STEPS_PROGRESS_TAG, MonokStepsProgressElement);
}
