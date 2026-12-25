import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ACCORDION_TAG = 'mk-wc-accordion';

export interface MonokAccordionChangeDetail {
  value: string[];
}

function parseValueList(raw: string | null): string[] {
  if (!raw || raw.trim() === '') return [];
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function isItemDisabled(item: HTMLElement, trigger: HTMLElement | null): boolean {
  if (item.hasAttribute('disabled') || item.getAttribute('data-disabled') === 'true') return true;
  if (trigger && (trigger.hasAttribute('disabled') || trigger.getAttribute('aria-disabled') === 'true')) {
    return true;
  }
  return false;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-accordion>`.
 * Strictly non-destructive: enhances existing `[data-part="item"]`,
 * `[data-part="trigger"]`, and `[data-part="content"]` nodes without clearing,
 * moving, wrapping, or removing framework-owned child DOM nodes.
 */
export class MonokAccordionElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'default-value', 'multiple', 'collapsible'];
  }

  private internalValue: string[] = [];
  private controlled = false;
  private attached = false;

  private readonly handleClick = (event: Event) => {
    const trigger = this.findOwnTriggerFromTarget(event.target);
    if (!trigger) return;
    const item = this.findItemForTrigger(trigger);
    if (!item || isItemDisabled(item, trigger)) return;
    const val = this.getItemValue(item, trigger);
    this.toggle(val);
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    const trigger = this.findOwnTriggerFromTarget(event.target);
    if (!trigger) return;
    const item = this.findItemForTrigger(trigger);
    if (!item || isItemDisabled(item, trigger)) return;

    const enabledTriggers = this.getEnabledTriggers();
    const idx = enabledTriggers.indexOf(trigger);
    if (idx < 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      enabledTriggers[(idx + 1) % enabledTriggers.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      enabledTriggers[(idx - 1 + enabledTriggers.length) % enabledTriggers.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      enabledTriggers[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      enabledTriggers[enabledTriggers.length - 1]?.focus();
    } else if (
      (event.key === 'Enter' || event.key === ' ') &&
      trigger.tagName.toUpperCase() !== 'BUTTON'
    ) {
      event.preventDefault();
      this.toggle(this.getItemValue(item, trigger));
    }
  };

  get value(): string[] {
    if (this.controlled) {
      return parseValueList(this.getAttribute('value'));
    }
    return [...this.internalValue];
  }

  set value(next: string[]) {
    this.controlled = true;
    this.setAttribute('value', next.join(','));
    this.syncState();
  }

  get multiple(): boolean {
    return this.hasAttribute('multiple') && this.getAttribute('multiple') !== 'false';
  }

  set multiple(value: boolean) {
    if (value) {
      this.setAttribute('multiple', '');
    } else {
      this.removeAttribute('multiple');
    }
  }

  get collapsible(): boolean {
    return this.getAttribute('collapsible') !== 'false';
  }

  set collapsible(value: boolean) {
    this.setAttribute('collapsible', String(value));
  }

  connectedCallback(): void {
    if (this.hasAttribute('value')) {
      this.controlled = true;
      this.internalValue = parseValueList(this.getAttribute('value'));
    } else if (this.hasAttribute('default-value')) {
      this.internalValue = parseValueList(this.getAttribute('default-value'));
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

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value') {
      if (newValue !== null) {
        this.controlled = true;
        this.internalValue = parseValueList(newValue);
      } else if (this.controlled) {
        this.internalValue = [];
      }
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  toggle(itemValue: string): string[] {
    const items = this.getItems();
    const targetItem = items.find((item) => this.getItemValue(item, this.getTrigger(item)) === itemValue);
    if (targetItem && isItemDisabled(targetItem, this.getTrigger(targetItem))) {
      return this.value;
    }

    const current = this.value;
    const isOpen = current.includes(itemValue);
    let next: string[];

    if (isOpen) {
      if (!this.collapsible && !this.multiple && current.length === 1) {
        return current;
      }
      next = current.filter((v) => v !== itemValue);
    } else {
      next = this.multiple ? [...current, itemValue] : [itemValue];
    }

    if (!this.controlled) {
      this.internalValue = next;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokAccordionChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: next },
      })
    );
    return next;
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="item"]')).filter(
      (el) => el.closest(MONOK_ACCORDION_TAG) === this
    );
  }

  private getTrigger(item: HTMLElement): HTMLElement | null {
    const trigger = item.querySelector<HTMLElement>('[data-part="trigger"]');
    return trigger && trigger.closest('[data-part="item"]') === item ? trigger : null;
  }

  private getContent(item: HTMLElement): HTMLElement | null {
    const content = item.querySelector<HTMLElement>('[data-part="content"]');
    return content && content.closest('[data-part="item"]') === item ? content : null;
  }

  private getItemValue(item: HTMLElement, trigger: HTMLElement | null): string {
    const explicit = item.getAttribute('data-value') ?? trigger?.getAttribute('data-value');
    if (explicit) return explicit;
    return String(this.getItems().indexOf(item));
  }

  private getEnabledTriggers(): HTMLElement[] {
    const result: HTMLElement[] = [];
    for (const item of this.getItems()) {
      const trigger = this.getTrigger(item);
      if (trigger && !isItemDisabled(item, trigger)) {
        result.push(trigger);
      }
    }
    return result;
  }

  private findOwnTriggerFromTarget(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof HTMLElement)) return null;
    const candidate = target.closest<HTMLElement>('[data-part="trigger"]');
    if (!candidate || candidate.closest(MONOK_ACCORDION_TAG) !== this) return null;
    return candidate;
  }

  private findItemForTrigger(trigger: HTMLElement): HTMLElement | null {
    const item = trigger.closest<HTMLElement>('[data-part="item"]');
    return item && item.closest(MONOK_ACCORDION_TAG) === this ? item : null;
  }

  private syncState(): void {
    const openValues = this.value;
    this.setAttribute('data-scope', 'accordion');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    for (const item of this.getItems()) {
      const trigger = this.getTrigger(item);
      const content = this.getContent(item);
      const val = this.getItemValue(item, trigger);
      const disabled = isItemDisabled(item, trigger);
      const open = openValues.includes(val);
      const state = open ? 'open' : 'closed';

      item.setAttribute('data-scope', 'accordion');
      item.setAttribute('data-state', state);
      item.setAttribute('data-disabled', String(disabled));

      if (trigger) {
        trigger.setAttribute('data-scope', 'accordion');
        trigger.setAttribute('data-state', state);
        trigger.setAttribute('aria-expanded', String(open));
        trigger.setAttribute('data-disabled', String(disabled));
        if (disabled) {
          trigger.setAttribute('aria-disabled', 'true');
        } else {
          trigger.removeAttribute('aria-disabled');
        }
        if (content && trigger.id && content.id) {
          trigger.setAttribute('aria-controls', content.id);
        }
      }

      if (content) {
        content.setAttribute('data-scope', 'accordion');
        content.setAttribute('data-state', state);
        content.hidden = !open;
        if (trigger && trigger.id && content.id) {
          content.setAttribute('aria-labelledby', trigger.id);
        }
      }
    }
  }
}

export function registerMonokAccordion(): boolean {
  return defineCustomElementOnce(MONOK_ACCORDION_TAG, MonokAccordionElement);
}
