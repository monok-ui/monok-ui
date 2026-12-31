import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TABS_TAG = 'mk-wc-tabs';

export type MonokTabsOrientation = 'horizontal' | 'vertical';
export type MonokTabsActivationMode = 'automatic' | 'manual';

export interface MonokTabsChangeDetail {
  value: string;
}

function getTriggerValue(el: HTMLElement): string {
  return el.getAttribute('data-value') ?? el.getAttribute('data-tab') ?? el.getAttribute('value') ?? '';
}

function getPanelValue(el: HTMLElement): string {
  return el.getAttribute('data-value') ?? el.getAttribute('data-panel') ?? el.getAttribute('value') ?? '';
}

function isTriggerDisabled(el: HTMLElement): boolean {
  return el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-tabs>`.
 * Strictly non-destructive: enhances existing `[role="tab"]` / `[data-part="trigger"]`
 * and `[role="tabpanel"]` / `[data-part="panel"]` nodes via attributes and `hidden`
 * without clearing, moving, wrapping, or deleting any framework-owned child DOM nodes.
 *
 * @attr {string} default-value - `data-value` of the tab selected at the start. Without it, the first tab that is not disabled.
 * @attr {string} value - Sets the selected tab from outside. It then changes only when you change this attribute.
 * @attr {'horizontal' | 'vertical'} orientation - Direction of the tabs, and of the arrow keys that move between them.
 * @attr {'automatic' | 'manual'} activation-mode - `manual` selects a tab on Enter or Space instead of with the arrow keys.
 * @fires {MonokTabsChangeDetail} mk-change - Another tab was selected, or should be when you set `value` yourself.
 * @part list - Holds the tabs. Name it with `aria-label`.
 * @part trigger - A tab: a `<button>` with a `data-value`. `disabled` skips it.
 * @part panel - What a tab shows. Its `data-value` matches its tab, and with an `id` on both they are linked for screen readers.
 * @method {(value: string) => boolean} select - Selects a tab by its `data-value`. Returns false when it is disabled or already selected.
 */
export class MonokTabsElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'default-value', 'orientation', 'activation-mode'];
  }

  private internalValue: string | null = null;
  private controlled = false;
  private attached = false;

  private readonly handleClick = (event: Event) => {
    const trigger = this.findOwnTriggerFromTarget(event.target);
    if (!trigger || isTriggerDisabled(trigger)) return;
    const nextValue = getTriggerValue(trigger);
    if (!nextValue) return;
    this.select(nextValue);
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    const trigger = this.findOwnTriggerFromTarget(event.target);
    if (!trigger || isTriggerDisabled(trigger)) return;

    const triggers = this.getEnabledTriggers();
    if (triggers.length === 0) return;
    const currentIndex = triggers.indexOf(trigger);
    if (currentIndex < 0) return;

    const nextKey = this.orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const prevKey = this.orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';

    let target: HTMLElement | undefined;
    if (event.key === nextKey) {
      event.preventDefault();
      target = triggers[(currentIndex + 1) % triggers.length];
    } else if (event.key === prevKey) {
      event.preventDefault();
      target = triggers[(currentIndex - 1 + triggers.length) % triggers.length];
    } else if (event.key === 'Home') {
      event.preventDefault();
      target = triggers[0];
    } else if (event.key === 'End') {
      event.preventDefault();
      target = triggers[triggers.length - 1];
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (this.activationMode === 'manual') {
        event.preventDefault();
        const val = getTriggerValue(trigger);
        if (val) this.select(val);
      }
      return;
    } else {
      return;
    }

    if (!target) return;
    target.focus();
    const targetVal = getTriggerValue(target);
    if (this.activationMode === 'automatic' && targetVal) {
      this.select(targetVal);
    } else {
      this.updateRovingTabindex(target);
    }
  };

  get value(): string | null {
    if (this.controlled) {
      return this.getAttribute('value');
    }
    return this.internalValue;
  }

  set value(next: string | null) {
    this.controlled = true;
    if (next === null) {
      this.removeAttribute('value');
    } else {
      this.setAttribute('value', next);
    }
    this.syncState();
  }

  get orientation(): MonokTabsOrientation {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set orientation(value: MonokTabsOrientation) {
    this.setAttribute('orientation', value);
    this.syncState();
  }

  get activationMode(): MonokTabsActivationMode {
    return this.getAttribute('activation-mode') === 'manual' ? 'manual' : 'automatic';
  }

  set activationMode(value: MonokTabsActivationMode) {
    this.setAttribute('activation-mode', value);
  }

  connectedCallback(): void {
    if (this.hasAttribute('value')) {
      this.controlled = true;
      this.internalValue = this.getAttribute('value');
    } else if (this.hasAttribute('default-value')) {
      this.internalValue = this.getAttribute('default-value');
    } else {
      const first = this.getEnabledTriggers()[0];
      if (first) {
        this.internalValue = getTriggerValue(first) || null;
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

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'value') {
      if (newValue !== null) {
        this.controlled = true;
        this.internalValue = newValue;
      } else if (this.controlled) {
        this.internalValue = null;
      }
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  select(nextValue: string): boolean {
    const trigger = this.getTriggers().find((el) => getTriggerValue(el) === nextValue);
    if (trigger && isTriggerDisabled(trigger)) return false;
    if (nextValue === this.value) return false;

    if (!this.controlled) {
      this.internalValue = nextValue;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokTabsChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: nextValue },
      })
    );
    return true;
  }

  private getTriggers(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[role="tab"], [data-part="trigger"]')).filter(
      (el) => el.closest(MONOK_TABS_TAG) === this
    );
  }

  private getEnabledTriggers(): HTMLElement[] {
    return this.getTriggers().filter((el) => !isTriggerDisabled(el));
  }

  private getPanels(): HTMLElement[] {
    return Array.from(
      this.querySelectorAll<HTMLElement>('[role="tabpanel"], [data-part="panel"]')
    ).filter((el) => el.closest(MONOK_TABS_TAG) === this);
  }

  private findOwnTriggerFromTarget(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof HTMLElement)) return null;
    const candidate = target.closest<HTMLElement>('[role="tab"], [data-part="trigger"]');
    if (!candidate || candidate.closest(MONOK_TABS_TAG) !== this) return null;
    return candidate;
  }

  private updateRovingTabindex(focused: HTMLElement): void {
    for (const trigger of this.getTriggers()) {
      trigger.setAttribute('tabindex', trigger === focused ? '0' : '-1');
    }
  }

  private syncState(): void {
    const triggers = this.getTriggers();
    const panels = this.getPanels();
    const activeValue = this.value;
    const orientation = this.orientation;

    this.setAttribute('data-scope', 'tabs');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-orientation', orientation);

    const list = this.querySelector<HTMLElement>('[role="tablist"], [data-part="list"]');
    if (list && list.closest(MONOK_TABS_TAG) === this) {
      if (!list.hasAttribute('role')) list.setAttribute('role', 'tablist');
      list.setAttribute('data-scope', 'tabs');
      if (!list.hasAttribute('data-part')) list.setAttribute('data-part', 'list');
      list.setAttribute('aria-orientation', orientation);
    }

    const panelByValue = new Map<string, HTMLElement>();
    for (const panel of panels) {
      panelByValue.set(getPanelValue(panel), panel);
    }

    const triggerByValue = new Map<string, HTMLElement>();
    let hasActiveTabindex = false;
    for (const trigger of triggers) {
      const val = getTriggerValue(trigger);
      const disabled = isTriggerDisabled(trigger);
      const active = val !== '' && val === activeValue;
      triggerByValue.set(val, trigger);

      if (!trigger.hasAttribute('role')) trigger.setAttribute('role', 'tab');
      trigger.setAttribute('data-scope', 'tabs');
      if (!trigger.hasAttribute('data-part')) trigger.setAttribute('data-part', 'trigger');
      trigger.setAttribute('aria-selected', String(active));
      trigger.setAttribute('data-state', active ? 'active' : 'inactive');
      trigger.setAttribute('data-disabled', String(disabled));
      trigger.setAttribute('tabindex', active && !disabled ? '0' : '-1');
      if (active && !disabled) {
        hasActiveTabindex = true;
      }

      const panel = panelByValue.get(val);
      if (panel && trigger.id && panel.id) {
        trigger.setAttribute('aria-controls', panel.id);
      }
    }

    // Ensure at least one enabled tab stays in the keyboard tab order
    if (!hasActiveTabindex) {
      const firstEnabled = triggers.find((el) => !isTriggerDisabled(el));
      if (firstEnabled) {
        firstEnabled.setAttribute('tabindex', '0');
      }
    }

    for (const panel of panels) {
      const val = getPanelValue(panel);
      const active = val !== '' && val === activeValue;
      if (!panel.hasAttribute('role')) panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('data-scope', 'tabs');
      if (!panel.hasAttribute('data-part')) panel.setAttribute('data-part', 'panel');
      panel.setAttribute('data-state', active ? 'active' : 'inactive');
      panel.hidden = !active;

      const trigger = triggerByValue.get(val);
      if (trigger && trigger.id && panel.id) {
        panel.setAttribute('aria-labelledby', trigger.id);
      }
    }
  }
}

export function registerMonokTabs(): boolean {
  return defineCustomElementOnce(MONOK_TABS_TAG, MonokTabsElement);
}
