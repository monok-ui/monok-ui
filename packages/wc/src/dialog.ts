import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_DIALOG_TAG = 'mk-wc-dialog';

export type MonokDialogCloseReason = 'escape' | 'backdrop' | 'trigger' | 'programmatic';

export interface MonokDialogOpenChangeDetail {
  open: boolean;
  reason?: MonokDialogCloseReason;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-dialog>`.
 * Strictly non-destructive: enhances existing `[data-part="backdrop"]` and
 * `[data-part="content"]` nodes in place without clearing, moving, or wrapping
 * framework-owned children. Supports backdrop click, Escape dismissal, `open`
 * attribute sync, focus entry & restoration, and SSR-safe imports.
 */
export class MonokDialogElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'close-on-backdrop', 'close-on-escape'];
  }

  private attached = false;
  private escapeAttached = false;
  private wasOpen = false;
  private lastFocused: HTMLElement | null = null;
  private pendingReason: MonokDialogCloseReason | undefined;

  private readonly handleClick = (event: Event) => {
    if (!this.open) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const closeTrigger = target.closest<HTMLElement>('[data-part="close-trigger"]');
    if (closeTrigger && closeTrigger.closest(MONOK_DIALOG_TAG) === this) {
      event.preventDefault();
      this.close('trigger');
      return;
    }

    const backdrop = this.getBackdrop();
    if (backdrop && target === backdrop && this.closeOnBackdrop) {
      this.close('backdrop');
    }
  };

  private readonly handleDocumentKeyDown = (event: KeyboardEvent) => {
    if (!this.open || event.isComposing) return;
    if (event.key !== 'Escape') return;
    if (!this.closeOnEscape) return;
    event.preventDefault();
    this.close('escape');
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
    return this.getAttribute('close-on-backdrop') !== 'false';
  }

  set closeOnBackdrop(value: boolean) {
    this.setAttribute('close-on-backdrop', String(value));
  }

  get closeOnEscape(): boolean {
    return this.getAttribute('close-on-escape') !== 'false';
  }

  set closeOnEscape(value: boolean) {
    this.setAttribute('close-on-escape', String(value));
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

  close(reason: MonokDialogCloseReason = 'programmatic'): void {
    if (!this.open) return;
    this.pendingReason = reason;
    this.removeAttribute('open');
    if (!this.isConnected) {
      this.syncState(false);
    }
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
    return candidate && candidate.closest(MONOK_DIALOG_TAG) === this ? candidate : null;
  }

  private getContent(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="content"]');
    return candidate && candidate.closest(MONOK_DIALOG_TAG) === this ? candidate : null;
  }

  private syncState(emitChange: boolean): void {
    const isOpen = this.open;
    const backdrop = this.getBackdrop();
    const content = this.getContent();
    const state = isOpen ? 'open' : 'closed';

    this.setAttribute('data-scope', 'dialog');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);

    const surface = backdrop ?? this;
    surface.hidden = !isOpen;
    surface.setAttribute('aria-hidden', String(!isOpen));
    surface.setAttribute('data-state', state);

    if (backdrop) {
      backdrop.setAttribute('data-scope', 'dialog');
    }

    const roleHost = content ?? this;
    if (!roleHost.hasAttribute('role')) {
      roleHost.setAttribute('role', 'dialog');
    }
    roleHost.setAttribute('aria-modal', 'true');
    roleHost.setAttribute('data-phase', state);
    if (content) {
      content.setAttribute('data-scope', 'dialog');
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
      const focusTarget =
        (content?.querySelector<HTMLElement>('[autofocus]') ?? content) || this;
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
      this.wasOpen = true;
      if (emitChange) {
        this.dispatchEvent(
          new CustomEvent<MonokDialogOpenChangeDetail>('mk-open-change', {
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
          new CustomEvent<MonokDialogOpenChangeDetail>('mk-open-change', {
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

export function registerMonokDialog(): boolean {
  return defineCustomElementOnce(MONOK_DIALOG_TAG, MonokDialogElement);
}
