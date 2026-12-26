import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_INLINE_CONFIRM_TAG = 'mk-wc-inline-confirm';

export type MonokInlineConfirmPhase = 'idle' | 'armed' | 'confirmed';

export interface MonokInlineConfirmDetail {
  phase: MonokInlineConfirmPhase;
}

function parseNonNegativeMs(raw: string | number | null, fallback: number): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.floor(parsed);
}

function parsePositiveMs(raw: string | number | null, fallback: number): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.floor(parsed);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-inline-confirm>`.
 * Strictly non-destructive enhancer for `[data-part="trigger"]` (or host
 * button fallback). Supports `arming-guard-ms` (default `250`), `auto-reset-ms`
 * (default `4000`), `idle-label`, `armed-label`, `confirmed-label`, and
 * `disabled`. Implements two-step `idle -> armed -> confirmed`, ignoring rapid
 * accidental double-clicks within `arming-guard-ms`. `Escape` cancels back to
 * `idle`, auto-reset timer cleans up on `disconnectedCallback`, emits
 * `mk-confirm`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokInlineConfirmElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return [
      'arming-guard-ms',
      'auto-reset-ms',
      'idle-label',
      'armed-label',
      'confirmed-label',
      'disabled',
    ];
  }

  private attached = false;
  private capturedIdleLabel: string | null = null;
  private currentPhase: MonokInlineConfirmPhase = 'idle';
  private armedAtMs: number | null = null;
  private autoResetTimer: ReturnType<typeof setTimeout> | null = null;

  get phase(): MonokInlineConfirmPhase {
    return this.currentPhase;
  }

  get armingGuardMs(): number {
    return parseNonNegativeMs(this.getAttribute('arming-guard-ms'), 250);
  }

  set armingGuardMs(value: number) {
    this.setAttribute('arming-guard-ms', String(parseNonNegativeMs(value, 250)));
  }

  get autoResetMs(): number {
    return parsePositiveMs(this.getAttribute('auto-reset-ms'), 4000);
  }

  set autoResetMs(value: number) {
    this.setAttribute('auto-reset-ms', String(parsePositiveMs(value, 4000)));
  }

  get idleLabel(): string {
    const attr = this.getAttribute('idle-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return this.capturedIdleLabel || 'Delete';
  }

  set idleLabel(value: string) {
    this.setAttribute('idle-label', value);
  }

  get armedLabel(): string {
    const attr = this.getAttribute('armed-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return 'Confirm?';
  }

  set armedLabel(value: string) {
    this.setAttribute('armed-label', value);
  }

  get confirmedLabel(): string {
    const attr = this.getAttribute('confirmed-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return 'Confirmed';
  }

  set confirmedLabel(value: string) {
    this.setAttribute('confirmed-label', value);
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
    this.captureInitialLabel();
    if (this.disabled && this.currentPhase === 'armed') {
      this.clearAutoResetTimer();
      this.currentPhase = 'idle';
      this.armedAtMs = null;
    }
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    this.clearAutoResetTimer();
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'disabled' && this.disabled && this.currentPhase === 'armed') {
      this.clearAutoResetTimer();
      this.currentPhase = 'idle';
      this.armedAtMs = null;
    }

    this.syncState();
  }

  press(): MonokInlineConfirmPhase | 'ignored' {
    if (this.disabled) return 'ignored';

    if (this.currentPhase === 'idle') {
      this.currentPhase = 'armed';
      this.armedAtMs = Date.now();
      this.scheduleAutoReset();
      this.syncState();
      return 'armed';
    }

    if (this.currentPhase === 'armed') {
      const elapsed = this.armedAtMs !== null ? Date.now() - this.armedAtMs : this.armingGuardMs;
      if (elapsed < this.armingGuardMs) {
        return 'ignored';
      }
      this.clearAutoResetTimer();
      this.currentPhase = 'confirmed';
      this.armedAtMs = null;
      this.syncState();
      this.dispatchEvent(
        new CustomEvent<MonokInlineConfirmDetail>('mk-confirm', {
          bubbles: true,
          composed: true,
          detail: { phase: 'confirmed' },
        })
      );
      return 'confirmed';
    }

    return 'ignored';
  }

  cancel(): boolean {
    if (this.currentPhase !== 'armed') return false;
    this.clearAutoResetTimer();
    this.currentPhase = 'idle';
    this.armedAtMs = null;
    this.syncState();
    return true;
  }

  reset(): void {
    this.clearAutoResetTimer();
    this.currentPhase = 'idle';
    this.armedAtMs = null;
    this.syncState();
  }

  private captureInitialLabel(): void {
    if (this.capturedIdleLabel !== null) return;
    const target = this.getTriggerPart() ?? this;
    if (target.children.length === 0) {
      const text = target.textContent?.trim();
      if (text) {
        this.capturedIdleLabel = text;
      }
    }
  }

  private scheduleAutoReset(): void {
    this.clearAutoResetTimer();
    this.autoResetTimer = setTimeout(() => {
      this.autoResetTimer = null;
      if (this.currentPhase === 'armed') {
        this.currentPhase = 'idle';
        this.armedAtMs = null;
        this.syncState();
      }
    }, this.autoResetMs);
  }

  private clearAutoResetTimer(): void {
    if (this.autoResetTimer !== null) {
      clearTimeout(this.autoResetTimer);
      this.autoResetTimer = null;
    }
  }

  private getTriggerPart(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="trigger"]');
    return el && el.closest(MONOK_INLINE_CONFIRM_TAG) === this ? el : null;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const triggerPart = this.getTriggerPart();
    if (triggerPart) {
      if (target.closest('[data-part="trigger"]') !== triggerPart) return;
      this.press();
      return;
    }

    if (target === this || this.contains(target)) {
      this.press();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape' && this.currentPhase === 'armed') {
      event.preventDefault();
      this.cancel();
      return;
    }

    const triggerPart = this.getTriggerPart();
    if (
      !triggerPart &&
      !this.disabled &&
      (event.key === 'Enter' || event.key === ' ') &&
      event.target === this
    ) {
      event.preventDefault();
      this.press();
    }
  };

  private syncState(): void {
    const isDisabled = this.disabled;
    const triggerPart = this.getTriggerPart();
    const target = triggerPart ?? this;

    this.setAttribute('data-scope', 'inline-confirm');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-phase', this.currentPhase);
    this.setAttribute('data-state', this.currentPhase);
    this.setAttribute('data-disabled', String(isDisabled));

    if (!triggerPart) {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'button');
      }
      if (!this.hasAttribute('tabindex')) {
        this.setAttribute('tabindex', isDisabled ? '-1' : '0');
      } else if (isDisabled) {
        this.setAttribute('tabindex', '-1');
      } else if (this.getAttribute('tabindex') === '-1') {
        this.setAttribute('tabindex', '0');
      }
    } else {
      triggerPart.setAttribute('data-scope', 'inline-confirm');
      triggerPart.setAttribute('data-phase', this.currentPhase);
      triggerPart.setAttribute('data-state', this.currentPhase);
    }

    if ('disabled' in target) {
      (target as HTMLButtonElement).disabled = isDisabled;
    }
    if (isDisabled) {
      target.setAttribute('aria-disabled', 'true');
    } else {
      target.removeAttribute('aria-disabled');
    }

    const nextLabel =
      this.currentPhase === 'armed'
        ? this.armedLabel
        : this.currentPhase === 'confirmed'
          ? this.confirmedLabel
          : this.idleLabel;
    if (target.children.length === 0 && target.textContent !== nextLabel) {
      target.textContent = nextLabel;
    }
  }
}

export function registerMonokInlineConfirm(): boolean {
  return defineCustomElementOnce(MONOK_INLINE_CONFIRM_TAG, MonokInlineConfirmElement);
}
