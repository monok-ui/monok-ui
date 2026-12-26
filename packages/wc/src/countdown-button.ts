import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COUNTDOWN_BUTTON_TAG = 'mk-wc-countdown-button';

export interface MonokCountdownButtonSendDetail {
  cooldown: number;
  remainingSeconds: number;
}

function parsePositiveSeconds(raw: string | number | null, fallback = 60): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.max(1, Math.floor(parsed));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-countdown-button>`.
 * Strictly non-destructive enhancer for `[data-part="button"]` (or host fallback).
 * Supports attributes `cooldown` (default `60`), `idle-label`, and `disabled`;
 * exposes `trigger()`, `reset()`, `remainingSeconds`, and `coolingDown`;
 * disables during cooldown, emits `mk-send`, cleans up interval on `disconnectedCallback`,
 * and guards disconnected `attributeChangedCallback`.
 */
export class MonokCountdownButtonElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['cooldown', 'idle-label', 'disabled'];
  }

  private attached = false;
  private capturedIdleLabel: string | null = null;
  private remaining = 0;
  private isCoolingDown = false;
  private timerId: ReturnType<typeof setInterval> | null = null;

  get cooldown(): number {
    return parsePositiveSeconds(this.getAttribute('cooldown'), 60);
  }

  set cooldown(value: number) {
    this.setAttribute('cooldown', String(parsePositiveSeconds(value, 60)));
  }

  get idleLabel(): string {
    const attr = this.getAttribute('idle-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return this.capturedIdleLabel || 'Send code';
  }

  set idleLabel(value: string) {
    this.setAttribute('idle-label', value);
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

  get remainingSeconds(): number {
    return this.remaining;
  }

  get coolingDown(): boolean {
    return this.isCoolingDown;
  }

  connectedCallback(): void {
    this.captureInitialLabel();
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    this.clearTimer();
    this.isCoolingDown = false;
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'cooldown' && !this.isCoolingDown) {
      this.remaining = 0;
    }

    this.syncState();
  }

  trigger(): boolean {
    if (this.disabled || this.isCoolingDown) return false;
    const total = this.cooldown;
    this.remaining = total;
    this.isCoolingDown = true;
    this.startTimer();
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokCountdownButtonSendDetail>('mk-send', {
        bubbles: true,
        composed: true,
        detail: {
          cooldown: total,
          remainingSeconds: this.remaining,
        },
      })
    );
    return true;
  }

  reset(): void {
    this.clearTimer();
    this.isCoolingDown = false;
    this.remaining = 0;
    this.syncState();
  }

  private captureInitialLabel(): void {
    if (this.capturedIdleLabel !== null) return;
    const target = this.getButtonPart() ?? this;
    if (target.children.length === 0) {
      const text = target.textContent?.trim();
      if (text) {
        this.capturedIdleLabel = text;
      }
    }
  }

  private startTimer(): void {
    this.clearTimer();
    this.timerId = setInterval(() => {
      if (this.remaining <= 1) {
        this.clearTimer();
        this.remaining = 0;
        this.isCoolingDown = false;
        this.syncState();
        return;
      }
      this.remaining -= 1;
      this.syncState();
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private getButtonPart(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="button"]');
    return el && el.closest(MONOK_COUNTDOWN_BUTTON_TAG) === this ? el : null;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const btnPart = this.getButtonPart();
    if (btnPart) {
      if (target.closest('[data-part="button"]') !== btnPart) return;
      this.trigger();
      return;
    }

    if (target === this || this.contains(target)) {
      this.trigger();
    }
  };

  private syncState(): void {
    const isDisabled = this.disabled;
    const blocked = isDisabled || this.isCoolingDown;
    const label = this.idleLabel;
    const displayText = this.isCoolingDown ? `${label} (${this.remaining}s)` : label;

    this.setAttribute('data-scope', 'countdown-button');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', this.isCoolingDown ? 'cooling-down' : 'idle');
    this.setAttribute('data-cooling-down', String(this.isCoolingDown));
    this.setAttribute('data-cooldown', String(this.cooldown));
    this.setAttribute('data-remaining', String(this.remaining));
    this.setAttribute('data-disabled', String(isDisabled));

    const btnPart = this.getButtonPart();
    const target = btnPart ?? this;

    if (!btnPart) {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'button');
      }
      if (!this.hasAttribute('tabindex')) {
        this.setAttribute('tabindex', blocked ? '-1' : '0');
      } else if (blocked) {
        this.setAttribute('tabindex', '-1');
      } else if (this.getAttribute('tabindex') === '-1') {
        this.setAttribute('tabindex', '0');
      }
    } else {
      btnPart.setAttribute('data-scope', 'countdown-button');
    }

    if ('disabled' in target) {
      (target as HTMLButtonElement).disabled = blocked;
    }
    if (blocked) {
      target.setAttribute('aria-disabled', 'true');
    } else {
      target.removeAttribute('aria-disabled');
    }

    target.style.fontVariantNumeric = 'tabular-nums';
    if (target.children.length === 0 && target.textContent !== displayText) {
      target.textContent = displayText;
    }
  }
}

export function registerMonokCountdownButton(): boolean {
  return defineCustomElementOnce(MONOK_COUNTDOWN_BUTTON_TAG, MonokCountdownButtonElement);
}
