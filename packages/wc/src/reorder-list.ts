import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_REORDER_LIST_TAG = 'mk-wc-reorder-list';

export interface MonokReorderDetail {
  orderedIds: string[];
  movedId?: string;
  fromIndex?: number;
  toIndex?: number;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

function isInteractiveSubControl(target: HTMLElement, item: HTMLElement): boolean {
  const control = target.closest('button, a, input, textarea, select, [contenteditable]');
  if (!control || control === item) return false;
  if (control.getAttribute('data-part') === 'handle') return false;
  return item.contains(control);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-reorder-list>`.
 * WCAG 2.5.7 non-destructive reorder list supporting single-pointer
 * `[data-part="move-up"]` / `[data-part="move-down"]` buttons and IME-safe
 * keyboard `Space`/`Enter` pick up -> `ArrowUp`/`ArrowDown` move ->
 * `Space`/`Enter` drop -> `Escape` revert to origin, emitting `mk-reorder`
 * with `{ orderedIds }` and announcing updates in `[data-part="announcer"]`.
 */
export class MonokReorderListElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['disabled', 'label'];
  }

  private attached = false;
  private grabbedItem: HTMLElement | null = null;
  private grabOriginIndex = -1;
  private grabCurrentIndex = -1;
  private lastAnnouncement = '';
  private announceToggle = false;

  get disabled(): boolean {
    return parseBoolAttr(this, 'disabled');
  }

  set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  getOrderedIds(): string[] {
    return this.getItems().map((item, idx) => this.getItemId(item, idx));
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
    this.clearGrabState();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'disabled' && this.disabled && this.grabbedItem) {
      this.clearGrabState();
    }
    this.syncState();
  }

  /** Programmatically move an item from `fromIndex` to `toIndex`, emitting `mk-reorder`. */
  moveItem(fromIndex: number, toIndex: number): boolean {
    const items = this.getItems();
    if (
      !Number.isInteger(fromIndex) ||
      !Number.isInteger(toIndex) ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= items.length ||
      toIndex >= items.length ||
      fromIndex === toIndex
    ) {
      return false;
    }

    const item = items[fromIndex];
    if (!item) return false;
    const moved = this.moveItemDom(items, fromIndex, toIndex);
    if (!moved) return false;

    const updatedItems = this.getItems();
    this.syncState();
    const movedId = this.getItemId(item, toIndex);
    const label = this.getItemLabel(item, toIndex);
    this.announce(`Moved ${label} to position ${toIndex + 1} of ${updatedItems.length}.`);
    this.emitReorder({
      orderedIds: updatedItems.map((el, idx) => this.getItemId(el, idx)),
      movedId,
      fromIndex,
      toIndex,
    });
    return true;
  }

  /** Re-sync ARIA defaults, boundary button disabled states, and indices after DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private readonly handleClick = (event: Event): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const trigger = target.closest<HTMLElement>('[data-part="move-up"], [data-part="move-down"]');
    if (!trigger || trigger.closest(MONOK_REORDER_LIST_TAG) !== this) return;
    if (trigger instanceof HTMLButtonElement && trigger.disabled) return;
    if (trigger.getAttribute('aria-disabled') === 'true') return;

    const item = trigger.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_REORDER_LIST_TAG) !== this) return;

    const items = this.getItems();
    const fromIndex = items.indexOf(item);
    if (fromIndex < 0) return;

    const direction = trigger.getAttribute('data-part') === 'move-up' ? -1 : 1;
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= items.length) return;

    const hadFocus = this.ownerDocument?.activeElement === trigger;
    const moved = this.moveItemDom(items, fromIndex, toIndex);
    if (!moved) return;

    const updatedItems = this.getItems();
    this.syncState();

    if (hadFocus) {
      const sameBtn = this.findOwnPart<HTMLButtonElement>(
        item,
        direction < 0 ? '[data-part="move-up"]' : '[data-part="move-down"]'
      );
      if (sameBtn && !sameBtn.disabled) {
        sameBtn.focus();
      } else {
        const oppositeBtn = this.findOwnPart<HTMLButtonElement>(
          item,
          direction < 0 ? '[data-part="move-down"]' : '[data-part="move-up"]'
        );
        if (oppositeBtn && !oppositeBtn.disabled) {
          oppositeBtn.focus();
        } else {
          item.focus();
        }
      }
    }

    const movedId = this.getItemId(item, toIndex);
    const label = this.getItemLabel(item, toIndex);
    this.announce(`Moved ${label} to position ${toIndex + 1} of ${updatedItems.length}.`);
    this.emitReorder({
      orderedIds: updatedItems.map((el, idx) => this.getItemId(el, idx)),
      movedId,
      fromIndex,
      toIndex,
    });
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    // IME composition safety
    if (event.isComposing || event.keyCode === 229) return;
    if (this.disabled) return;

    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_REORDER_LIST_TAG) !== this) return;
    if (isInteractiveSubControl(target, item)) return;

    const items = this.getItems();
    const itemIndex = items.indexOf(item);
    if (itemIndex < 0) return;

    const key = event.key;
    const isActivate = key === ' ' || key === 'Spacebar' || key === 'Enter';

    if (!this.grabbedItem) {
      if (!isActivate) return;
      event.preventDefault();
      this.grabbedItem = item;
      this.grabOriginIndex = itemIndex;
      this.grabCurrentIndex = itemIndex;
      item.setAttribute('data-grabbed', 'true');
      this.setAttribute('data-grabbing', 'true');
      const label = this.getItemLabel(item, itemIndex);
      this.announce(
        `Picked up ${label}, position ${itemIndex + 1} of ${items.length}. Use Arrow Up or Arrow Down to move, Space or Enter to drop, Escape to cancel.`
      );
      return;
    }

    if (item !== this.grabbedItem) return;

    if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      const delta = key === 'ArrowUp' ? -1 : 1;
      const nextIndex = this.grabCurrentIndex + delta;
      if (nextIndex < 0 || nextIndex >= items.length) return;

      const moved = this.moveItemDom(items, this.grabCurrentIndex, nextIndex);
      if (!moved) return;

      this.grabCurrentIndex = nextIndex;
      this.syncState();
      if (typeof target.focus === 'function') {
        target.focus();
      }
      const updatedItems = this.getItems();
      const label = this.getItemLabel(item, nextIndex);
      this.announce(`Moved ${label} to position ${nextIndex + 1} of ${updatedItems.length}.`);
      return;
    }

    if (isActivate) {
      event.preventDefault();
      const fromIndex = this.grabOriginIndex;
      const toIndex = this.grabCurrentIndex;
      this.clearGrabState();
      this.syncState();
      if (typeof target.focus === 'function') {
        target.focus();
      }
      const updatedItems = this.getItems();
      const label = this.getItemLabel(item, toIndex);
      this.announce(`Dropped ${label} at position ${toIndex + 1} of ${updatedItems.length}.`);
      if (toIndex !== fromIndex) {
        const movedId = this.getItemId(item, toIndex);
        this.emitReorder({
          orderedIds: updatedItems.map((el, idx) => this.getItemId(el, idx)),
          movedId,
          fromIndex,
          toIndex,
        });
      }
      return;
    }

    if (key === 'Escape') {
      event.preventDefault();
      const originIndex = this.grabOriginIndex;
      const currentIndex = this.grabCurrentIndex;
      if (currentIndex !== originIndex && originIndex >= 0 && originIndex < items.length) {
        this.moveItemDom(items, currentIndex, originIndex);
      }
      this.clearGrabState();
      this.syncState();
      if (typeof target.focus === 'function') {
        target.focus();
      }
      const updatedItems = this.getItems();
      const label = this.getItemLabel(item, originIndex);
      this.announce(
        `Cancelled move. ${label} returned to position ${originIndex + 1} of ${updatedItems.length}.`
      );
    }
  };

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_REORDER_LIST_TAG) === this
    );
  }

  private getListContainer(): HTMLElement | null {
    const list = this.querySelector<HTMLElement>('[data-part="list"], ul, ol');
    if (list && list.closest(MONOK_REORDER_LIST_TAG) === this) return list;
    return null;
  }

  private getAnnouncer(): HTMLElement | null {
    const announcer = this.querySelector<HTMLElement>('[data-part="announcer"]');
    if (announcer && announcer.closest(MONOK_REORDER_LIST_TAG) === this) return announcer;
    return null;
  }

  private findOwnPart<T extends HTMLElement>(item: HTMLElement, selector: string): T | null {
    const el = item.querySelector<T>(selector);
    if (el && el.closest('[data-part="item"]') === item) return el;
    return null;
  }

  private getItemId(item: HTMLElement, fallbackIndex: number): string {
    const id =
      item.getAttribute('data-id') ??
      (item.id ? item.id : null) ??
      item.getAttribute('data-value');
    return id && id.trim().length > 0 ? id.trim() : String(fallbackIndex);
  }

  private getItemLabel(item: HTMLElement, fallbackIndex: number): string {
    const labelEl = this.findOwnPart<HTMLElement>(item, '[data-part="label"]');
    const explicit =
      item.getAttribute('data-label') ??
      labelEl?.textContent ??
      item.getAttribute('aria-label') ??
      item.getAttribute('data-id') ??
      item.id;
    const trimmed = explicit?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : `Item ${fallbackIndex + 1}`;
  }

  private moveItemDom(items: HTMLElement[], fromIndex: number, toIndex: number): boolean {
    const item = items[fromIndex];
    const ref = items[toIndex];
    if (!item || !ref) return false;
    const parent = item.parentElement;
    if (!parent || ref.parentElement !== parent) return false;

    if (toIndex < fromIndex) {
      parent.insertBefore(item, ref);
    } else {
      parent.insertBefore(item, ref.nextSibling);
    }
    return true;
  }

  private clearGrabState(): void {
    if (this.grabbedItem) {
      this.grabbedItem.removeAttribute('data-grabbed');
    }
    this.removeAttribute('data-grabbing');
    this.grabbedItem = null;
    this.grabOriginIndex = -1;
    this.grabCurrentIndex = -1;
  }

  private announce(message: string): void {
    const announcer = this.getAnnouncer();
    if (!announcer) return;
    if (message === this.lastAnnouncement) {
      this.announceToggle = !this.announceToggle;
    } else {
      this.lastAnnouncement = message;
      this.announceToggle = false;
    }
    announcer.textContent = this.announceToggle ? `${message}\u200B` : message;
  }

  private emitReorder(detail: MonokReorderDetail): void {
    this.dispatchEvent(
      new CustomEvent<MonokReorderDetail>('mk-reorder', {
        bubbles: true,
        composed: true,
        detail,
      })
    );
  }

  private syncState(): void {
    const disabled = this.disabled;
    const label = this.getAttribute('label')?.trim();
    const listContainer = this.getListContainer();
    const items = this.getItems();
    const announcer = this.getAnnouncer();

    this.setAttribute('data-scope', 'reorder-list');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-count', String(items.length));

    if (listContainer) {
      const isNativeList = listContainer.tagName === 'UL' || listContainer.tagName === 'OL';
      if (!isNativeList && !listContainer.hasAttribute('role')) {
        listContainer.setAttribute('role', 'list');
      }
      if (label && !listContainer.hasAttribute('aria-label') && !listContainer.hasAttribute('aria-labelledby')) {
        listContainer.setAttribute('aria-label', label);
      }
    } else {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'list');
      }
      if (label && !this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
        this.setAttribute('aria-label', label);
      }
    }

    if (announcer) {
      announcer.setAttribute('data-scope', 'reorder-list');
      if (!announcer.hasAttribute('role')) {
        announcer.setAttribute('role', 'status');
      }
      if (!announcer.hasAttribute('aria-live')) {
        announcer.setAttribute('aria-live', 'polite');
      }
      if (!announcer.hasAttribute('aria-atomic')) {
        announcer.setAttribute('aria-atomic', 'true');
      }
    }

    items.forEach((item, idx) => {
      item.setAttribute('data-scope', 'reorder-list');
      item.setAttribute('data-index', String(idx));
      if (item.tagName !== 'LI' && !item.hasAttribute('role')) {
        item.setAttribute('role', 'listitem');
      }
      const handle = this.findOwnPart<HTMLElement>(item, '[data-part="handle"]');
      if (handle && !handle.hasAttribute('tabindex') && handle.tagName !== 'BUTTON') {
        handle.setAttribute('tabindex', disabled ? '-1' : '0');
      } else if (!handle && !item.hasAttribute('tabindex')) {
        item.setAttribute('tabindex', disabled ? '-1' : '0');
      }

      const upBtn = this.findOwnPart<HTMLButtonElement>(item, '[data-part="move-up"]');
      const downBtn = this.findOwnPart<HTMLButtonElement>(item, '[data-part="move-down"]');
      const disableUp = disabled || idx === 0;
      const disableDown = disabled || idx === items.length - 1;

      if (upBtn) {
        if ('disabled' in upBtn) {
          upBtn.disabled = disableUp;
        }
        if (disableUp) {
          upBtn.setAttribute('aria-disabled', 'true');
        } else {
          upBtn.removeAttribute('aria-disabled');
        }
      }

      if (downBtn) {
        if ('disabled' in downBtn) {
          downBtn.disabled = disableDown;
        }
        if (disableDown) {
          downBtn.setAttribute('aria-disabled', 'true');
        } else {
          downBtn.removeAttribute('aria-disabled');
        }
      }
    });
  }
}

export function registerMonokReorderList(): boolean {
  return defineCustomElementOnce(MONOK_REORDER_LIST_TAG, MonokReorderListElement);
}
