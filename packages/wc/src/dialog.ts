import { getOverlayManager, OVERLAY_POLICY } from '@monok-ui/dom';
import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

let dialogSequence = 0;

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
 *
 * @attr {boolean} open - Shows the dialog. Add or remove it, or call `showModal()` and `close()`.
 * @attr {boolean} close-on-backdrop - Closes on a press outside the panel. On by default, `false` turns it off.
 * @attr {boolean} close-on-escape - Closes on Escape. On by default, `false` turns it off.
 * @fires {MonokDialogOpenChangeDetail} mk-open-change - The dialog opened or closed. `reason` says why it closed.
 * @part backdrop - Covers the page and holds the panel. A press on it closes the dialog.
 * @part content - The panel. Name it with `aria-labelledby` or `aria-label`. Focus moves to an element with `autofocus` inside it, or to the panel.
 * @part close-trigger - A button inside the dialog that closes it.
 * @method {() => void} showModal - Opens the dialog and keeps focus and scrolling inside it.
 * @method {(reason?: MonokDialogCloseReason) => void} close - Closes the dialog and returns focus to the button that opened it.
 */
export class MonokDialogElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'close-on-backdrop', 'close-on-escape'];
  }

  private attached = false;
  private readonly layerId = `mk-wc-dialog-${(dialogSequence += 1)}`;
  private leaveLayer: (() => void) | null = null;
  private wasOpen = false;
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
    // Starts noting presses now, so the first opening already knows which button caused it.
    getOverlayManager(this.ownerDocument);
    this.syncState(false);
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
    this.exitLayer();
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

  /** Focus trap, scroll lock and Escape come from the same page-wide stack every adapter uses. */
  private enterLayer(content: HTMLElement | null): void {
    if (this.leaveLayer) return;
    const contentEl = content ?? this;
    this.leaveLayer = getOverlayManager(this.ownerDocument).register({
      ...OVERLAY_POLICY.dialog,
      id: this.layerId,
      contentEl,
      initialFocusEl: contentEl.querySelector<HTMLElement>('[autofocus]') ?? contentEl,
      onRequestClose: () => {
        if (this.closeOnEscape) this.close('escape');
      },
    });
  }

  private exitLayer(): void {
    const leave = this.leaveLayer;
    this.leaveLayer = null;
    leave?.();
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
      this.enterLayer(content);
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
      this.wasOpen = false;
      this.exitLayer();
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
      this.enterLayer(content);
    } else {
      this.exitLayer();
    }
  }
}

export function registerMonokDialog(): boolean {
  return defineCustomElementOnce(MONOK_DIALOG_TAG, MonokDialogElement);
}
