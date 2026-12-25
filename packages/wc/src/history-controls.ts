import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_HISTORY_CONTROLS_TAG = 'mk-wc-history-controls';

export type MonokHistoryAction = 'undo' | 'redo';

export interface MonokHistoryActionDetail {
  action: MonokHistoryAction;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-history-controls>`.
 * Syncs `can-undo` / `can-redo` boolean attributes onto owned `[data-part="undo"]`
 * and `[data-part="redo"]` controls and dispatches `undo` / `redo` CustomEvents
 * without destroying or mutating child DOM structure.
 */
export class MonokHistoryControlsElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['can-undo', 'can-redo'];
  }

  private attached = false;

  get canUndo(): boolean {
    return parseBoolAttr(this, 'can-undo');
  }

  set canUndo(next: boolean) {
    if (next) this.setAttribute('can-undo', '');
    else this.removeAttribute('can-undo');
  }

  get canRedo(): boolean {
    return parseBoolAttr(this, 'can-redo');
  }

  set canRedo(next: boolean) {
    if (next) this.setAttribute('can-redo', '');
    else this.removeAttribute('can-redo');
  }

  connectedCallback(): void {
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

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync disabled states after dynamic child updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  undo(): boolean {
    if (!this.canUndo) return false;
    this.dispatchEvent(
      new CustomEvent<MonokHistoryActionDetail>('undo', {
        bubbles: true,
        composed: true,
        detail: { action: 'undo' },
      })
    );
    return true;
  }

  redo(): boolean {
    if (!this.canRedo) return false;
    this.dispatchEvent(
      new CustomEvent<MonokHistoryActionDetail>('redo', {
        bubbles: true,
        composed: true,
        detail: { action: 'redo' },
      })
    );
    return true;
  }

  private getControls(part: MonokHistoryAction): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)).filter(
      (el) => el.closest(MONOK_HISTORY_CONTROLS_TAG) === this
    );
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const undoEl = target.closest<HTMLElement>('[data-part="undo"]');
    if (undoEl && undoEl.closest(MONOK_HISTORY_CONTROLS_TAG) === this) {
      this.undo();
      return;
    }

    const redoEl = target.closest<HTMLElement>('[data-part="redo"]');
    if (redoEl && redoEl.closest(MONOK_HISTORY_CONTROLS_TAG) === this) {
      this.redo();
    }
  };

  private syncState(): void {
    const canUndo = this.canUndo;
    const canRedo = this.canRedo;

    this.setAttribute('data-scope', 'history-controls');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }
    this.setAttribute('data-can-undo', String(canUndo));
    this.setAttribute('data-can-redo', String(canRedo));

    for (const undoEl of this.getControls('undo')) {
      undoEl.setAttribute('data-scope', 'history-controls');
      undoEl.setAttribute('aria-disabled', String(!canUndo));
      if (undoEl instanceof HTMLButtonElement) {
        undoEl.disabled = !canUndo;
      }
    }

    for (const redoEl of this.getControls('redo')) {
      redoEl.setAttribute('data-scope', 'history-controls');
      redoEl.setAttribute('aria-disabled', String(!canRedo));
      if (redoEl instanceof HTMLButtonElement) {
        redoEl.disabled = !canRedo;
      }
    }
  }
}

export function registerMonokHistoryControls(): boolean {
  return defineCustomElementOnce(MONOK_HISTORY_CONTROLS_TAG, MonokHistoryControlsElement);
}
