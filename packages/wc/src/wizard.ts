import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_WIZARD_TAG = 'mk-wc-wizard';

export interface MonokWizardStepChangeDetail {
  step: number;
  previousStep: number;
  total: number;
  stepId: string | null;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

function parseStepAttr(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}

function isDisabledEl(el: Element): boolean {
  return el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-wizard>`.
 * Synchronizes `[data-part="step"]` status/ARIA attributes and shows the active
 * `[data-part="panel"]`, handles `[data-part="next"]` / `[data-part="prev"]`
 * (and step clicks respecting `linear`), reflects `step`, and emits `stepchange`.
 */
export class MonokWizardElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['step', 'linear'];
  }

  private currentStep = 0;
  private attached = false;

  get step(): number {
    if (this.hasAttribute('step')) {
      return this.clampStep(parseStepAttr(this.getAttribute('step')));
    }
    return this.currentStep;
  }

  set step(next: number) {
    if (!Number.isFinite(next)) return;
    const target = Math.trunc(next);
    if (!this.isConnected) {
      this.setAttribute('step', String(target));
      return;
    }
    this.goTo(target);
  }

  get linear(): boolean {
    return parseBoolAttr(this, 'linear');
  }

  set linear(next: boolean) {
    if (next) this.setAttribute('linear', '');
    else this.removeAttribute('linear');
  }

  get count(): number {
    return this.getTotalCount();
  }

  connectedCallback(): void {
    const seed = this.hasAttribute('step') ? parseStepAttr(this.getAttribute('step')) : this.currentStep;
    this.currentStep = this.clampStep(seed);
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
    if (name === 'step') {
      this.currentStep = this.clampStep(parseStepAttr(newValue));
    }
    this.syncState();
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.currentStep = this.clampStep(this.currentStep);
    this.syncState();
  }

  goTo(targetStep: number): boolean {
    const total = this.getTotalCount();
    if (total === 0 || !Number.isFinite(targetStep)) return false;

    const steps = this.getSteps();
    const nextStep = this.clampStep(Math.trunc(targetStep));
    const previousStep = this.clampStep(this.currentStep);
    if (nextStep === previousStep) return false;
    const targetStepEl = steps[nextStep];
    if (targetStepEl && isDisabledEl(targetStepEl)) return false;

    this.currentStep = nextStep;
    this.setAttribute('step', String(nextStep));
    if (this.isConnected) {
      this.syncState();
    }

    const stepId = targetStepEl?.getAttribute('data-step-id') ?? targetStepEl?.id ?? null;
    this.dispatchEvent(
      new CustomEvent<MonokWizardStepChangeDetail>('stepchange', {
        bubbles: true,
        composed: true,
        detail: {
          step: nextStep,
          previousStep,
          total,
          stepId: stepId && stepId.trim().length > 0 ? stepId : null,
        },
      })
    );
    return true;
  }

  next(): boolean {
    const candidate = this.findAdjacentEnabledStep(1);
    if (candidate === null) return false;
    return this.goTo(candidate);
  }

  prev(): boolean {
    const candidate = this.findAdjacentEnabledStep(-1);
    if (candidate === null) return false;
    return this.goTo(candidate);
  }

  private getSteps(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="step"]')).filter(
      (el) => el.closest(MONOK_WIZARD_TAG) === this
    );
  }

  private getPanels(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="panel"]')).filter(
      (el) => el.closest(MONOK_WIZARD_TAG) === this
    );
  }

  private getControls(part: 'prev' | 'next'): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)).filter(
      (el) => el.closest(MONOK_WIZARD_TAG) === this
    );
  }

  private getTotalCount(): number {
    return Math.max(this.getSteps().length, this.getPanels().length);
  }

  private clampStep(raw: number): number {
    const total = this.getTotalCount();
    if (total === 0) return 0;
    return Math.max(0, Math.min(total - 1, raw));
  }

  private findAdjacentEnabledStep(direction: -1 | 1): number | null {
    const total = this.getTotalCount();
    const steps = this.getSteps();
    let idx = this.clampStep(this.currentStep) + direction;
    while (idx >= 0 && idx < total) {
      const stepEl = steps[idx];
      if (!stepEl || !isDisabledEl(stepEl)) {
        return idx;
      }
      idx += direction;
    }
    return null;
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const nextBtn = target.closest<HTMLElement>('[data-part="next"]');
    if (nextBtn && nextBtn.closest(MONOK_WIZARD_TAG) === this) {
      if (!isDisabledEl(nextBtn)) {
        this.next();
      }
      return;
    }

    const prevBtn = target.closest<HTMLElement>('[data-part="prev"]');
    if (prevBtn && prevBtn.closest(MONOK_WIZARD_TAG) === this) {
      if (!isDisabledEl(prevBtn)) {
        this.prev();
      }
      return;
    }

    const stepEl = target.closest<HTMLElement>('[data-part="step"]');
    if (stepEl && stepEl.closest(MONOK_WIZARD_TAG) === this) {
      if (isDisabledEl(stepEl)) return;
      const idx = this.getSteps().indexOf(stepEl);
      if (idx < 0) return;
      if (this.linear && idx > this.currentStep) return;
      this.goTo(idx);
    }
  };

  private syncState(): void {
    const steps = this.getSteps();
    const panels = this.getPanels();
    const total = Math.max(steps.length, panels.length);
    const active = this.clampStep(this.currentStep);
    this.currentStep = active;

    this.setAttribute('data-scope', 'wizard');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-step', String(active));
    this.setAttribute('data-count', String(total));

    steps.forEach((stepEl, idx) => {
      stepEl.setAttribute('data-scope', 'wizard');
      stepEl.setAttribute('data-index', String(idx));
      if (isDisabledEl(stepEl)) {
        stepEl.setAttribute('data-status', 'disabled');
        stepEl.removeAttribute('aria-current');
      } else if (idx === active) {
        stepEl.setAttribute('data-status', 'active');
        stepEl.setAttribute('aria-current', 'step');
      } else if (idx < active) {
        stepEl.setAttribute('data-status', 'completed');
        stepEl.removeAttribute('aria-current');
      } else {
        stepEl.setAttribute('data-status', 'pending');
        stepEl.removeAttribute('aria-current');
      }
    });

    panels.forEach((panel, idx) => {
      const isActive = idx === active;
      panel.setAttribute('data-scope', 'wizard');
      panel.setAttribute('data-index', String(idx));
      panel.setAttribute('data-active', String(isActive));
      panel.setAttribute('aria-hidden', String(!isActive));
      panel.hidden = !isActive;
    });

    const canPrev = this.findAdjacentEnabledStep(-1) !== null;
    const canNext = this.findAdjacentEnabledStep(1) !== null;

    for (const prevBtn of this.getControls('prev')) {
      prevBtn.setAttribute('data-scope', 'wizard');
      prevBtn.setAttribute('aria-disabled', String(!canPrev));
      if (prevBtn instanceof HTMLButtonElement) {
        prevBtn.disabled = !canPrev;
      }
    }

    for (const nextBtn of this.getControls('next')) {
      nextBtn.setAttribute('data-scope', 'wizard');
      nextBtn.setAttribute('aria-disabled', String(!canNext));
      if (nextBtn instanceof HTMLButtonElement) {
        nextBtn.disabled = !canNext;
      }
    }
  }
}

export function registerMonokWizard(): boolean {
  return defineCustomElementOnce(MONOK_WIZARD_TAG, MonokWizardElement);
}
