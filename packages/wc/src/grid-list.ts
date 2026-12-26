import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_GRID_LIST_TAG = 'mk-wc-grid-list';

export type MonokGridListSelectionMode = 'none' | 'single' | 'multiple';

export interface MonokGridListSelectionChangeDetail {
  selectedIds: string[];
}

export interface MonokGridListActivateDetail {
  id: string;
}

function normalizeSelectionMode(raw: string | null): MonokGridListSelectionMode {
  if (raw === 'single' || raw === 'multiple') {
    return raw;
  }
  return 'none';
}

function isItemOwnDisabled(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled') && el.getAttribute('disabled') !== 'false') return true;
  return el.getAttribute('aria-disabled') === 'true';
}

function readItemId(el: HTMLElement, index: number): string {
  return el.getAttribute('data-id')?.trim() || el.id.trim() || String(index);
}

function readItemText(el: HTMLElement): string {
  return el.getAttribute('data-text')?.trim() || el.textContent?.trim() || '';
}

function parseSelectedAttr(raw: string | null): string[] {
  if (!raw || raw.trim() === '') return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-grid-list>`.
 * Strictly non-destructive enhancer for `[data-part="item"]` rows (`data-id`, optional
 * `data-text`, optional `disabled`/`aria-disabled`). Supports `selection-mode="none|single|multiple"`,
 * ArrowDown/ArrowUp/Home/End skipping disabled items, Shift+Arrow range selection,
 * Ctrl/Cmd+A select-all, Space/Enter toggle/activate, wrap-around typeahead prefix jump,
 * ArrowRight/ArrowLeft/Escape inner-focus tracking (`data-inner-focus`), `mk-selection-change`
 * CustomEvents, and disconnected `attributeChangedCallback` guard.
 */
export class MonokGridListElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['selection-mode', 'selected', 'disabled', 'label'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private currentSelectionMode: MonokGridListSelectionMode = 'none';
  private selectedIdList: string[] = [];
  private focusedId: string | null = null;
  private anchorId: string | null = null;
  private innerFocusActive = false;
  private typeaheadBuffer = '';
  private lastTypeaheadAt = 0;

  get selectionMode(): MonokGridListSelectionMode {
    return this.currentSelectionMode;
  }

  set selectionMode(next: MonokGridListSelectionMode) {
    const normalized = normalizeSelectionMode(next);
    this.currentSelectionMode = normalized;
    this.reflectAttr('selection-mode', normalized);
    if (this.isConnected) {
      this.selectedIdList = this.sanitizeSelection(this.selectedIdList);
      this.syncState();
    }
  }

  get selectedIds(): string[] {
    return this.selectedIdList.slice();
  }

  set selectedIds(ids: string[]) {
    const next = this.sanitizeSelection(ids);
    this.selectedIdList = next;
    this.reflectAttr('selected', next.length > 0 ? next.join(',') : null);
    if (this.isConnected) {
      this.syncState();
    }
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

  get innerFocus(): boolean {
    return this.innerFocusActive;
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attached = true;
    }

    if (!this.initialized) {
      this.currentSelectionMode = normalizeSelectionMode(this.getAttribute('selection-mode'));
      const rawSelected = parseSelectedAttr(this.getAttribute('selected'));
      this.selectedIdList = this.sanitizeSelection(rawSelected);
      const enabled = this.getEnabledEntries();
      this.focusedId = enabled[0]?.id ?? null;
      this.anchorId = this.focusedId;
      this.initialized = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'selection-mode') {
      this.currentSelectionMode = normalizeSelectionMode(newValue);
      this.selectedIdList = this.sanitizeSelection(this.selectedIdList);
    } else if (name === 'selected') {
      this.selectedIdList = this.sanitizeSelection(parseSelectedAttr(newValue));
    }

    this.syncState();
  }

  /** Re-sync roving tabindex, selection, and inner-focus state after DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.selectedIdList = this.sanitizeSelection(this.selectedIdList);
    this.syncState();
  }

  /** Select all enabled items (multiple selection mode only). */
  selectAll(): boolean {
    if (this.disabled || this.currentSelectionMode !== 'multiple') return false;
    const allEnabled = this.getEnabledEntries().map((entry) => entry.id);
    return this.commitSelection(allEnabled);
  }

  /** Clear all selected items. */
  clearSelection(): boolean {
    if (this.disabled || this.currentSelectionMode === 'none') return false;
    return this.commitSelection([]);
  }

  private reflectAttr(name: string, value: string | null): void {
    this.reflecting = true;
    try {
      if (value === null) {
        this.removeAttribute(name);
      } else if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_GRID_LIST_TAG) === this
    );
  }

  private getEntries(): Array<{ el: HTMLElement; id: string; text: string; disabled: boolean }> {
    return this.getItems().map((el, index) => ({
      el,
      id: readItemId(el, index),
      text: readItemText(el),
      disabled: isItemOwnDisabled(el),
    }));
  }

  private getEnabledEntries(): Array<{ el: HTMLElement; id: string; text: string; disabled: boolean }> {
    return this.getEntries().filter((entry) => !entry.disabled);
  }

  private sanitizeSelection(raw: readonly string[]): string[] {
    if (this.currentSelectionMode === 'none') return [];
    const enabledIds = new Set(this.getEnabledEntries().map((entry) => entry.id));
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of raw) {
      if (seen.has(id) || !enabledIds.has(id)) continue;
      seen.add(id);
      out.push(id);
      if (this.currentSelectionMode === 'single') break;
    }
    return out;
  }

  private arraysEqual(a: readonly string[], b: readonly string[]): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  private commitSelection(raw: readonly string[]): boolean {
    const next = this.sanitizeSelection(raw);
    const changed = !this.arraysEqual(next, this.selectedIdList);
    this.selectedIdList = next;
    this.reflectAttr('selected', next.length > 0 ? next.join(',') : null);
    if (this.isConnected) {
      this.syncState();
    }
    if (changed) {
      this.dispatchEvent(
        new CustomEvent<MonokGridListSelectionChangeDetail>('mk-selection-change', {
          bubbles: true,
          composed: true,
          detail: { selectedIds: next.slice() },
        })
      );
    }
    return changed;
  }

  private selectRange(fromId: string, toId: string): string[] {
    const enabledIds = this.getEnabledEntries().map((entry) => entry.id);
    const a = enabledIds.indexOf(fromId);
    const b = enabledIds.indexOf(toId);
    if (a === -1 || b === -1) return [toId];
    const start = Math.min(a, b);
    const end = Math.max(a, b);
    return enabledIds.slice(start, end + 1);
  }

  private toggleItem(id: string, shiftKey: boolean): boolean {
    if (this.disabled || this.currentSelectionMode === 'none') return false;
    const entry = this.getEntries().find((item) => item.id === id);
    if (!entry || entry.disabled) return false;

    if (this.currentSelectionMode === 'single') {
      const next = this.selectedIdList[0] === id ? [] : [id];
      return this.commitSelection(next);
    }

    if (shiftKey && this.anchorId) {
      return this.commitSelection(this.selectRange(this.anchorId, id));
    }

    const exists = this.selectedIdList.includes(id);
    const next = exists
      ? this.selectedIdList.filter((item) => item !== id)
      : [...this.selectedIdList, id];
    this.anchorId = id;
    return this.commitSelection(next);
  }

  private moveFocusTo(entry: { el: HTMLElement; id: string }, updateAnchor: boolean): void {
    if (this.focusedId !== entry.id) {
      this.focusedId = entry.id;
      this.innerFocusActive = false;
    }
    if (updateAnchor) {
      this.anchorId = entry.id;
    }
    this.syncState();
    entry.el.focus();
  }

  private findItemEntryFromTarget(
    target: EventTarget | null
  ): { el: HTMLElement; id: string; text: string; disabled: boolean } | null {
    if (!(target instanceof Element)) return null;
    const item = target.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_GRID_LIST_TAG) !== this) return null;
    return this.getEntries().find((entry) => entry.el === item) ?? null;
  }

  private readonly handleClick = (event: Event): void => {
    if (this.disabled) return;
    const entry = this.findItemEntryFromTarget(event.target);
    if (!entry || entry.disabled) return;

    // Preserve clicks on nested interactive controls inside a row.
    if (event.target instanceof Element && event.target !== entry.el) {
      const nestedInteractive = event.target.closest('button, a, input, select, textarea');
      if (nestedInteractive && nestedInteractive !== entry.el && entry.el.contains(nestedInteractive)) {
        this.focusedId = entry.id;
        this.innerFocusActive = true;
        this.syncState();
        return;
      }
    }

    const shiftKey = event instanceof MouseEvent ? event.shiftKey : false;
    this.focusedId = entry.id;
    if (!shiftKey) {
      this.anchorId = entry.id;
    }
    this.innerFocusActive = false;
    if (this.currentSelectionMode !== 'none') {
      this.toggleItem(entry.id, shiftKey);
    } else {
      this.syncState();
    }
    entry.el.focus();
  };

  private readonly handleFocusIn = (event: Event): void => {
    const entry = this.findItemEntryFromTarget(event.target);
    if (!entry || entry.disabled) return;
    const insideChild = event.target instanceof Element && event.target !== entry.el;
    this.focusedId = entry.id;
    this.innerFocusActive = insideChild;
    this.syncState();
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const entry = this.findItemEntryFromTarget(event.target);
    if (!entry || entry.disabled) return;

    const fromInnerControl = event.target instanceof Element && event.target !== entry.el;
    const enabled = this.getEnabledEntries();
    if (enabled.length === 0) return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      if (fromInnerControl) return;
      if (this.currentSelectionMode === 'multiple') {
        event.preventDefault();
        this.selectAll();
      }
      return;
    }

    const currentIdx = Math.max(
      0,
      enabled.findIndex((item) => item.id === entry.id)
    );

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = enabled[Math.min(enabled.length - 1, currentIdx + 1)]!;
      const extending = event.shiftKey && this.currentSelectionMode === 'multiple' && Boolean(this.anchorId);
      this.moveFocusTo(next, !extending);
      if (extending && this.anchorId) {
        this.commitSelection(this.selectRange(this.anchorId, next.id));
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = enabled[Math.max(0, currentIdx - 1)]!;
      const extending = event.shiftKey && this.currentSelectionMode === 'multiple' && Boolean(this.anchorId);
      this.moveFocusTo(next, !extending);
      if (extending && this.anchorId) {
        this.commitSelection(this.selectRange(this.anchorId, next.id));
      }
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.moveFocusTo(enabled[0]!, true);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.moveFocusTo(enabled[enabled.length - 1]!, true);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focusedId = entry.id;
      this.innerFocusActive = true;
      this.syncState();
      return;
    }

    if (event.key === 'ArrowLeft') {
      if (this.innerFocusActive) {
        event.preventDefault();
        this.innerFocusActive = false;
        this.syncState();
        if (fromInnerControl) {
          entry.el.focus();
        }
      }
      return;
    }

    if (event.key === 'Escape') {
      if (this.innerFocusActive) {
        event.preventDefault();
        this.innerFocusActive = false;
        this.syncState();
        if (fromInnerControl) {
          entry.el.focus();
        }
        return;
      }
      if (this.currentSelectionMode !== 'none' && this.selectedIdList.length > 0) {
        event.preventDefault();
        this.commitSelection([]);
      }
      return;
    }

    if (fromInnerControl) return;

    if (event.key === ' ' || event.key === 'Spacebar') {
      if (this.currentSelectionMode !== 'none') {
        event.preventDefault();
        this.toggleItem(entry.id, event.shiftKey);
      }
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.currentSelectionMode !== 'none') {
        this.toggleItem(entry.id, event.shiftKey);
      }
      this.dispatchEvent(
        new CustomEvent<MonokGridListActivateDetail>('mk-activate', {
          bubbles: true,
          composed: true,
          detail: { id: entry.id },
        })
      );
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      if (now - this.lastTypeaheadAt > 600) {
        this.typeaheadBuffer = '';
      }
      this.lastTypeaheadAt = now;
      this.typeaheadBuffer += event.key.toLowerCase();

      for (let offset = 1; offset <= enabled.length; offset += 1) {
        const candidate = enabled[(currentIdx + offset) % enabled.length]!;
        if (candidate.text.toLowerCase().startsWith(this.typeaheadBuffer)) {
          event.preventDefault();
          this.moveFocusTo(candidate, true);
          break;
        }
      }
    }
  };

  private syncState(): void {
    const mode = this.currentSelectionMode;
    const disabled = this.disabled;
    const entries = this.getEntries();
    const enabled = entries.filter((entry) => !entry.disabled);

    if (
      !this.focusedId ||
      !enabled.some((entry) => entry.id === this.focusedId)
    ) {
      this.focusedId = enabled[0]?.id ?? null;
      this.innerFocusActive = false;
    }
    if (
      !this.anchorId ||
      !enabled.some((entry) => entry.id === this.anchorId)
    ) {
      this.anchorId = this.focusedId;
    }

    this.setAttribute('data-scope', 'grid-list');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'grid');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Grid list');
    }

    this.setAttribute('data-selection-mode', mode);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-inner-focus', String(this.innerFocusActive));

    if (mode === 'multiple') {
      this.setAttribute('aria-multiselectable', 'true');
    } else {
      this.removeAttribute('aria-multiselectable');
    }

    const selectedSet = new Set(this.selectedIdList);

    for (const entry of entries) {
      const itemDisabled = disabled || entry.disabled;
      const isFocused = !itemDisabled && entry.id === this.focusedId;
      const isSelected = mode !== 'none' && selectedSet.has(entry.id);

      entry.el.setAttribute('data-scope', 'grid-list');
      entry.el.setAttribute('role', 'row');
      entry.el.setAttribute('tabindex', itemDisabled ? '-1' : isFocused ? '0' : '-1');
      entry.el.setAttribute('data-focused', String(isFocused));

      if (mode === 'none') {
        entry.el.removeAttribute('aria-selected');
        entry.el.removeAttribute('data-selected');
      } else {
        entry.el.setAttribute('aria-selected', String(isSelected));
        entry.el.setAttribute('data-selected', String(isSelected));
      }

      if (isFocused && this.innerFocusActive) {
        entry.el.setAttribute('data-inner-focus', 'true');
      } else {
        entry.el.removeAttribute('data-inner-focus');
      }

      if (itemDisabled) {
        entry.el.setAttribute('aria-disabled', 'true');
      } else {
        entry.el.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokGridList(): boolean {
  return defineCustomElementOnce(MONOK_GRID_LIST_TAG, MonokGridListElement);
}
