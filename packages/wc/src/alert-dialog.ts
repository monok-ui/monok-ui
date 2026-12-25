import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ALERT_DIALOG_TAG = 'mk-wc-alert-dialog';

export type MonokAlertDialogCloseReason =
  | 'confirm'
  | 'cancel'
  | 'escape'
  | 'backdrop'
  | 'programmatic';

export interface MonokAlertDialogActionDetail {
  reason: MonokAlertDialogCloseReason;
}

export interface MonokAlertDialogOpenChangeDetail {
  open: boolean;
  reason?: MonokAlertDialogCloseReason;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-alert-dialog>`.
 * Strictly non-destructive: enhances existing `[data-part="backdrop"]`,
 * `[data-part="content"]`, `[data-part="confirm-trigger"]`, and
 * `[data-part="cancel-trigger"]` nodes in place.
 *
 * Safety defaults per WAI-ARIA APG `alertdialog`: backdrop click and Escape
 * dismissal are **locked** by default unless `close-on-backdrop` or
 * `close-on-escape` is explicitly set.
 */
export class MonokAlertDialogElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'close-on-backdrop', 'close-on-escape'];
  }

  private attached = false;
  private escapeAttached = false;
  private wasOpen = false;
  private lastFocused: HTMLElement | null = null;
  private pendingReason: MonokAlertDialogCloseReason | undefined;

  private readonly handleClick = (event: Event) => {
    if (!this.open) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const confirmTrigger = target.closest<HTMLElement>('[data-part="confirm-trigger"]');
    if (confirmTrigger && confirmTrigger.closest(MONOK_ALERT_DIALOG_TAG) === this) {
      event.preventDefault();
      this.confirm();
      return;
    }

    const cancelTrigger = target.closest<HTMLElement>(
      '[data-part="cancel-trigger"], [data-part="close-trigger"]'
    );
    if (cancelTrigger && cancelTrigger.closest(MONOK_ALERT_DIALOG_TAG) === this) {
      event.preventDefault();
      this.cancel('cancel');
      return;
    }

    const backdrop = this.getBackdrop();
    if (backdrop && target === backdrop && this.closeOnBackdrop) {
      this.cancel('backdrop');
    }
  };

  private readonly handleDocumentKeyDown = (event: KeyboardEvent) => {
    if (!this.open || event.isComposing) return;
    if (event.key !== 'Escape') return;
    if (!this.closeOnEscape) return;
    event.preventDefault();
    this.cancel('escape');
  };

  get open(): boolean {
    return this.hasAttribute('open') && this.getAttribute('open') !== 'false';
  }

  set open(next: boolean) {
    if (next) {
      this.showModal();
    } else {
      this.close('programmatic');
    }
  }

  get closeOnBackdrop(): boolean {
    const raw = this.getAttribute('close-on-backdrop');
    return raw !== null && raw !== 'false';
  }

  set closeOnBackdrop(value: boolean) {
    if (value) {
      this.setAttribute('close-on-backdrop', 'true');
    } else {
      this.removeAttribute('close-on-backdrop');
    }
  }

  get closeOnEscape(): boolean {
    const raw = this.getAttribute('close-on-escape');
    return raw !== null && raw !== 'false';
  }

  set closeOnEscape(value: boolean) {
    if (value) {
      this.setAttribute('close-on-escape', 'true');
    } else {
      this.removeAttribute('close-on-escape');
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
    this.detachEscapeListener();
  }

  attributeChangedCallback(name: string): void {
    if (name === 'open' && this.isConnected) {
      this.syncState(true);
    }
  }

  showModal(): void {
    if (this.open) return;
    this.pendingReason = 'programmatic';
    this.setAttribute('open', '');
    if (!this.isConnected) {
      this.syncState(false);
    }
  }

  close(reason: MonokAlertDialogCloseReason = 'programmatic'): void {
    if (!this.open) return;
    this.pendingReason = reason;
    this.removeAttribute('open');
    if (!this.isConnected) {
      this.syncState(false);
    }
  }

  confirm(): void {
    if (!this.open) return;
    this.dispatchEvent(
      new CustomEvent<MonokAlertDialogActionDetail>('confirm', {
        bubbles: true,
        composed: true,
        detail: { reason: 'confirm' },
      })
    );
    this.close('confirm');
  }

  cancel(reason: MonokAlertDialogCloseReason = 'cancel'): void {
    if (!this.open) return;
    this.dispatchEvent(
      new CustomEvent<MonokAlertDialogActionDetail>('cancel', {
        bubbles: true,
        composed: true,
        detail: { reason },
      })
    );
    this.close(reason);
  }

  private attachEscapeListener(): void {
    if (this.escapeAttached || typeof document === 'undefined') return;
    document.addEventListener('keydown', this.handleDocumentKeyDown);
    this.escapeAttached = true;
  }

  private detachEscapeListener(): void {
    if (!this.escapeAttached || typeof document === 'undefined') return;
    document.removeEventListener('keydown', this.handleDocumentKeyDown);
    this.escapeAttached = false;
  }

  private getBackdrop(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="backdrop"]');
    return candidate && candidate.closest(MONOK_ALERT_DIALOG_TAG) === this ? candidate : null;
  }

  private getContent(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="content"]');
    return candidate && candidate.closest(MONOK_ALERT_DIALOG_TAG) === this ? candidate : null;
  }

  private syncState(emitChange: boolean): void {
    const isOpen = this.open;
    const backdrop = this.getBackdrop();
    const content = this.getContent();
    const state = isOpen ? 'open' : 'closed';

    this.setAttribute('data-scope', 'alert-dialog');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);

    const surface = backdrop ?? this;
    surface.hidden = !isOpen;
    surface.setAttribute('aria-hidden', String(!isOpen));
    surface.setAttribute('data-state', state);

    if (backdrop) {
      backdrop.setAttribute('data-scope', 'alert-dialog');
    }

    const roleHost = content ?? this;
    if (!roleHost.hasAttribute('role')) {
      roleHost.setAttribute('role', 'alertdialog');
    }
    roleHost.setAttribute('aria-modal', 'true');
    roleHost.setAttribute('data-phase', state);
    if (content) {
      content.setAttribute('data-scope', 'alert-dialog');
      if (!content.hasAttribute('tabindex')) {
        content.setAttribute('tabindex', '-1');
      }
    }

    const reason = this.pendingReason;
    this.pendingReason = undefined;

    if (isOpen && !this.wasOpen) {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        this.lastFocused = document.activeElement !== this ? document.activeElement : null;
      }
      this.attachEscapeListener();
      const cancelBtn = content?.querySelector<HTMLElement>('[data-part="cancel-trigger"]') ?? null;
      const focusTarget =
        (content?.querySelector<HTMLElement>('[autofocus]') ?? cancelBtn ?? content) || this;
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
      this.wasOpen = true;
      if (emitChange) {
        this.dispatchEvent(
          new CustomEvent<MonokAlertDialogOpenChangeDetail>('mk-open-change', {
            bubbles: true,
            composed: true,
            detail: { open: true, reason },
          })
        );
      }
    } else if (!isOpen && this.wasOpen) {
      this.detachEscapeListener();
      const restore = this.lastFocused;
      this.lastFocused = null;
      this.wasOpen = false;
      if (restore && restore.isConnected && typeof restore.focus === 'function') {
        restore.focus();
      }
      if (emitChange) {
        this.dispatchEvent(
          new CustomEvent<MonokAlertDialogOpenChangeDetail>('mk-open-change', {
            bubbles: true,
            composed: true,
            detail: { open: false, reason },
          })
        );
      }
    } else if (isOpen) {
      this.attachEscapeListener();
    } else {
      this.detachEscapeListener();
    }
  }
}

export function registerMonokAlertDialog(): boolean {
  return defineCustomElementOnce(MONOK_ALERT_DIALOG_TAG, MonokAlertDialogElement);
}
