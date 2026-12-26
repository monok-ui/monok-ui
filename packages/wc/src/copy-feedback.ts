import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COPY_FEEDBACK_TAG = 'mk-wc-copy-feedback';

export type MonokCopyFeedbackStatus = 'idle' | 'copied' | 'error';

export interface MonokCopyFeedbackDetail {
  value: string;
}

export interface MonokCopyFeedbackStatusDetail {
  status: MonokCopyFeedbackStatus;
}

function parseTimeoutMs(raw: string | number | null, fallback = 3000): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(30_000, Math.floor(parsed));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-copy-feedback>`.
 * Non-destructive enhancer for `[data-part="trigger"]` (or host button fallback).
 * Supports `value`, `timeout-ms` (default `3000`), `idle-label`, `copied-label`,
 * `error-label`, and optional `disabled`. Manages `idle -> copied | error` with
 * safe `navigator.clipboard.writeText` guard and `execCommand('copy')` fallback,
 * cleans up auto-reset timers on `disconnectedCallback`, keeps `aria-live="polite"`,
 * emits `mk-copy` `{ value }` and `mk-status-change` `{ status }`, and guards
 * disconnected `attributeChangedCallback`.
 */
export class MonokCopyFeedbackElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'timeout-ms', 'idle-label', 'copied-label', 'error-label', 'disabled'];
  }

  private attached = false;
  private capturedIdleLabel: string | null = null;
  private currentStatus: MonokCopyFeedbackStatus = 'idle';
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get status(): MonokCopyFeedbackStatus {
    return this.currentStatus;
  }

  get copied(): boolean {
    return this.currentStatus === 'copied';
  }

  get timeoutMs(): number {
    return parseTimeoutMs(this.getAttribute('timeout-ms'), 3000);
  }

  set timeoutMs(next: number) {
    this.setAttribute('timeout-ms', String(parseTimeoutMs(next, 3000)));
  }

  get idleLabel(): string {
    const attr = this.getAttribute('idle-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return this.capturedIdleLabel || 'Copy';
  }

  set idleLabel(next: string) {
    this.setAttribute('idle-label', next);
  }

  get copiedLabel(): string {
    const attr = this.getAttribute('copied-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return 'Copied';
  }

  set copiedLabel(next: string) {
    this.setAttribute('copied-label', next);
  }

  get errorLabel(): string {
    const attr = this.getAttribute('error-label');
    if (attr !== null && attr.trim().length > 0) return attr.trim();
    return 'Copy failed';
  }

  set errorLabel(next: string) {
    this.setAttribute('error-label', next);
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
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    this.clearTimer();
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  async copy(): Promise<boolean> {
    if (this.disabled) return false;
    const text = this.value;
    let ok = false;

    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok && typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      let textarea: HTMLTextAreaElement | null = null;
      try {
        textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.insetInlineStart = '-9999px';
        document.body?.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      } finally {
        textarea?.remove();
      }
    }

    if (ok) {
      this.transitionStatus('copied', true);
      this.dispatchEvent(
        new CustomEvent<MonokCopyFeedbackDetail>('mk-copy', {
          bubbles: true,
          composed: true,
          detail: { value: text },
        })
      );
      this.dispatchEvent(
        new CustomEvent<MonokCopyFeedbackStatusDetail>('mk-status-change', {
          bubbles: true,
          composed: true,
          detail: { status: 'copied' },
        })
      );
      return true;
    }

    this.transitionStatus('error', true);
    this.dispatchEvent(
      new CustomEvent<MonokCopyFeedbackStatusDetail>('mk-status-change', {
        bubbles: true,
        composed: true,
        detail: { status: 'error' },
      })
    );
    return false;
  }

  reset(): void {
    const changed = this.currentStatus !== 'idle';
    this.transitionStatus('idle', false);
    if (changed) {
      this.dispatchEvent(
        new CustomEvent<MonokCopyFeedbackStatusDetail>('mk-status-change', {
          bubbles: true,
          composed: true,
          detail: { status: 'idle' },
        })
      );
    }
  }

  private transitionStatus(next: MonokCopyFeedbackStatus, scheduleReset: boolean): void {
    this.clearTimer();
    this.currentStatus = next;
    if (this.isConnected) {
      this.syncState();
    }
    if (scheduleReset) {
      this.resetTimer = setTimeout(() => {
        this.resetTimer = null;
        if (this.currentStatus !== 'idle') {
          this.currentStatus = 'idle';
          if (this.isConnected) {
            this.syncState();
          }
          this.dispatchEvent(
            new CustomEvent<MonokCopyFeedbackStatusDetail>('mk-status-change', {
              bubbles: true,
              composed: true,
              detail: { status: 'idle' },
            })
          );
        }
      }, this.timeoutMs);
    }
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  private getTriggerPart(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="trigger"]');
    return el && el.closest(MONOK_COPY_FEEDBACK_TAG) === this ? el : null;
  }

  private getLabelPart(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="label"]');
    return el && el.closest(MONOK_COPY_FEEDBACK_TAG) === this ? el : null;
  }

  private captureInitialLabel(): void {
    if (this.capturedIdleLabel !== null) return;
    const labelTarget = this.getLabelPart() ?? this.getTriggerPart() ?? this;
    if (labelTarget.children.length === 0) {
      const text = labelTarget.textContent?.trim();
      if (text) {
        this.capturedIdleLabel = text;
      }
    }
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const triggerPart = this.getTriggerPart();
    if (triggerPart) {
      if (target.closest('[data-part="trigger"]') !== triggerPart) return;
      void this.copy();
      return;
    }

    if (target === this || this.contains(target)) {
      void this.copy();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.keyCode === 229 || this.disabled) return;
    const triggerPart = this.getTriggerPart();
    if (
      !triggerPart &&
      (event.key === 'Enter' || event.key === ' ') &&
      event.target === this
    ) {
      event.preventDefault();
      void this.copy();
    }
  };

  private syncState(): void {
    const isDisabled = this.disabled;
    const triggerPart = this.getTriggerPart();
    const target = triggerPart ?? this;
    const status = this.currentStatus;

    this.setAttribute('data-scope', 'copy-feedback');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('aria-live')) {
      this.setAttribute('aria-live', 'polite');
    }
    this.setAttribute('data-status', status);
    this.setAttribute('data-state', status);
    this.setAttribute('data-copied', String(status === 'copied'));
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
      triggerPart.setAttribute('data-scope', 'copy-feedback');
      triggerPart.setAttribute('data-status', status);
      triggerPart.setAttribute('data-state', status);
      triggerPart.setAttribute('data-copied', String(status === 'copied'));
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
      status === 'copied'
        ? this.copiedLabel
        : status === 'error'
          ? this.errorLabel
          : this.idleLabel;
    const labelTarget = this.getLabelPart() ?? target;
    if (labelTarget.children.length === 0 && labelTarget.textContent !== nextLabel) {
      labelTarget.textContent = nextLabel;
    }
  }
}

export function registerMonokCopyFeedback(): boolean {
  return defineCustomElementOnce(MONOK_COPY_FEEDBACK_TAG, MonokCopyFeedbackElement);
}
