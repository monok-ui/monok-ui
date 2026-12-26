import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_DISCLOSURE_GROUP_TAG = 'mk-wc-disclosure-group';

export interface MonokDisclosureGroupChangeDetail {
  expandedIds: string[];
}

let nextDisclosureUid = 1;

function parseIdList(raw: string | null): string[] {
  if (!raw || raw.trim() === '') return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function isItemDisabled(item: HTMLElement, trigger: HTMLElement | null): boolean {
  if (item.hasAttribute('disabled') || item.getAttribute('data-disabled') === 'true') return true;
  if (
    trigger &&
    (trigger.hasAttribute('disabled') || trigger.getAttribute('aria-disabled') === 'true')
  ) {
    return true;
  }
  return false;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-disclosure-group>`.
 * Strictly non-destructive enhancer for `[data-part="item"]` (`data-id`,
 * `[data-part="trigger"]`, `[data-part="panel"]`). Supports `allows-multiple`
 * boolean attr, `expandAll()`, `collapseAll()`, `toggle(id)`, preserves
 * hand-authored panel IDs, toggles `hidden` without deleting DOM nodes, emits
 * `mk-change` `{ expandedIds }`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokDisclosureGroupElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['allows-multiple', 'disabled', 'default-expanded'];
  }

  private readonly instanceUid = nextDisclosureUid++;
  private expanded: string[] = [];
  private initialized = false;
  private attached = false;

  get allowsMultiple(): boolean {
    return this.hasAttribute('allows-multiple') && this.getAttribute('allows-multiple') !== 'false';
  }

  set allowsMultiple(next: boolean) {
    if (next) {
      this.setAttribute('allows-multiple', '');
    } else {
      this.removeAttribute('allows-multiple');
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

  get expandedIds(): string[] {
    return [...this.expanded];
  }

  connectedCallback(): void {
    if (!this.initialized) {
      this.initialized = true;
      const rawDefault = this.getAttribute('default-expanded');
      if (rawDefault !== null) {
        const items = this.getItems();
        const validIds = new Set(items.map((item, idx) => this.getItemId(item, idx)));
        const seeded: string[] = [];
        for (const id of parseIdList(rawDefault)) {
          if (!validIds.has(id) || seeded.includes(id)) continue;
          seeded.push(id);
          if (!this.allowsMultiple) break;
        }
        this.expanded = seeded;
      }
    }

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
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'allows-multiple' && !this.allowsMultiple && this.expanded.length > 1) {
      this.expanded = [this.expanded[0]!];
    }

    this.syncState();
  }

  toggle(id: string): string[] {
    if (this.disabled) return this.expandedIds;
    const items = this.getItems();
    const matchIndex = items.findIndex((item, idx) => this.getItemId(item, idx) === id);
    if (matchIndex < 0) return this.expandedIds;

    const item = items[matchIndex]!;
    const trigger = this.getTrigger(item);
    if (isItemDisabled(item, trigger)) return this.expandedIds;

    const isOpen = this.expanded.includes(id);
    const next = isOpen
      ? this.expanded.filter((entry) => entry !== id)
      : this.allowsMultiple
        ? [...this.expanded, id]
        : [id];

    this.expanded = next;
    this.syncState();
    this.emitChange();
    return this.expandedIds;
  }

  expandAll(): string[] {
    if (this.disabled || !this.allowsMultiple) return this.expandedIds;
    const items = this.getItems();
    const next: string[] = [];
    for (let idx = 0; idx < items.length; idx += 1) {
      const item = items[idx]!;
      const trigger = this.getTrigger(item);
      if (isItemDisabled(item, trigger)) continue;
      next.push(this.getItemId(item, idx));
    }

    if (next.length === this.expanded.length && next.every((id) => this.expanded.includes(id))) {
      return this.expandedIds;
    }

    this.expanded = next;
    this.syncState();
    this.emitChange();
    return this.expandedIds;
  }

  collapseAll(): string[] {
    if (this.disabled || this.expanded.length === 0) return this.expandedIds;
    this.expanded = [];
    this.syncState();
    this.emitChange();
    return this.expandedIds;
  }

  private emitChange(): void {
    this.dispatchEvent(
      new CustomEvent<MonokDisclosureGroupChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { expandedIds: this.expandedIds },
      })
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const trigger = target.closest<HTMLElement>('[data-part="trigger"]');
    if (!trigger || trigger.closest(MONOK_DISCLOSURE_GROUP_TAG) !== this) return;
    const item = trigger.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_DISCLOSURE_GROUP_TAG) !== this) return;
    if (isItemDisabled(item, trigger)) return;

    const idx = this.getItems().indexOf(item);
    if (idx < 0) return;
    this.toggle(this.getItemId(item, idx));
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.isComposing || event.keyCode === 229) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const trigger = target.closest<HTMLElement>('[data-part="trigger"]');
    if (!trigger || trigger.closest(MONOK_DISCLOSURE_GROUP_TAG) !== this) return;
    const item = trigger.closest<HTMLElement>('[data-part="item"]');
    if (!item || item.closest(MONOK_DISCLOSURE_GROUP_TAG) !== this) return;
    if (isItemDisabled(item, trigger)) return;

    if (
      (event.key === 'Enter' || event.key === ' ') &&
      trigger.tagName.toUpperCase() !== 'BUTTON'
    ) {
      event.preventDefault();
      const idx = this.getItems().indexOf(item);
      if (idx >= 0) this.toggle(this.getItemId(item, idx));
    }
  };

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_DISCLOSURE_GROUP_TAG) === this
    );
  }

  private getTrigger(item: HTMLElement): HTMLElement | null {
    const trigger = item.querySelector<HTMLElement>('[data-part="trigger"]');
    return trigger && trigger.closest('[data-part="item"]') === item ? trigger : null;
  }

  private getPanel(item: HTMLElement): HTMLElement | null {
    const panel = item.querySelector<HTMLElement>('[data-part="panel"]');
    return panel && panel.closest('[data-part="item"]') === item ? panel : null;
  }

  private getItemId(item: HTMLElement, index: number): string {
    const explicit = item.getAttribute('data-id')?.trim();
    return explicit && explicit.length > 0 ? explicit : String(index);
  }

  private syncState(): void {
    const groupDisabled = this.disabled;
    const items = this.getItems();
    const validIds = new Set(items.map((item, idx) => this.getItemId(item, idx)));
    this.expanded = this.expanded.filter((id) => validIds.has(id));

    this.setAttribute('data-scope', 'disclosure-group');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-allows-multiple', String(this.allowsMultiple));
    this.setAttribute('data-disabled', String(groupDisabled));
    this.setAttribute('data-expanded-count', String(this.expanded.length));

    for (let idx = 0; idx < items.length; idx += 1) {
      const item = items[idx]!;
      const trigger = this.getTrigger(item);
      const panel = this.getPanel(item);
      const id = this.getItemId(item, idx);
      const itemDisabled = groupDisabled || isItemDisabled(item, trigger);
      const isOpen = this.expanded.includes(id);
      const state = isOpen ? 'open' : 'closed';

      item.setAttribute('data-scope', 'disclosure-group');
      item.setAttribute('data-state', state);
      item.setAttribute('data-disabled', String(itemDisabled));

      if (panel && !panel.id) {
        panel.id = `mk-dg-panel-${this.instanceUid}-${idx}`;
      }

      if (trigger) {
        trigger.setAttribute('data-scope', 'disclosure-group');
        trigger.setAttribute('data-state', state);
        trigger.setAttribute('aria-expanded', String(isOpen));
        trigger.setAttribute('data-disabled', String(itemDisabled));
        if (panel?.id) {
          trigger.setAttribute('aria-controls', panel.id);
        }
        if ('disabled' in trigger) {
          (trigger as HTMLButtonElement).disabled = itemDisabled;
        }
        if (itemDisabled) {
          trigger.setAttribute('aria-disabled', 'true');
        } else {
          trigger.removeAttribute('aria-disabled');
        }
      }

      if (panel) {
        panel.setAttribute('data-scope', 'disclosure-group');
        panel.setAttribute('data-state', state);
        panel.hidden = !isOpen;
        if (trigger?.id && !panel.hasAttribute('aria-labelledby')) {
          panel.setAttribute('aria-labelledby', trigger.id);
        }
      }
    }
  }
}

export function registerMonokDisclosureGroup(): boolean {
  return defineCustomElementOnce(MONOK_DISCLOSURE_GROUP_TAG, MonokDisclosureGroupElement);
}
