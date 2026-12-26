import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ACTION_BAR_TAG = 'mk-wc-action-bar';

export interface MonokActionBarActionDetail {
  actionId: string;
}

export interface MonokActionBarClearDetail {
  previousCount: number;
}

function parseSelectedCount(raw: string | number | null): number {
  if (raw === null || raw === '') return 0;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.floor(parsed);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-action-bar>`.
 * Non-destructive bulk-selection toolbar enhancer: reads `selected-count`,
 * auto-sets `hidden` when `0`, syncs `[data-part="count"]`, wires
 * `[data-part="clear"]` and `[data-part="action"]` buttons with
 * `data-action-id`, emits `mk-action` `{ actionId }` and `mk-clear`, and
 * guards disconnected `attributeChangedCallback`.
 */
export class MonokActionBarElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['selected-count', 'count-label', 'disabled'];
  }

  private attached = false;
  private hostDisabledParts = new WeakSet<HTMLElement>();

  get selectedCount(): number {
    return parseSelectedCount(this.getAttribute('selected-count'));
  }

  set selectedCount(next: number) {
    this.setAttribute('selected-count', String(parseSelectedCount(next)));
  }

  get open(): boolean {
    return this.selectedCount > 0;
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

  clear(): boolean {
    if (this.disabled) return false;
    const previousCount = this.selectedCount;
    if (previousCount === 0) return false;
    this.selectedCount = 0;
    this.dispatchEvent(
      new CustomEvent<MonokActionBarClearDetail>('mk-clear', {
        bubbles: true,
        composed: true,
        detail: { previousCount },
      })
    );
    return true;
  }

  triggerAction(actionId: string): boolean {
    if (this.disabled || !this.open) return false;
    const trimmed = actionId.trim();
    if (!trimmed) return false;
    this.dispatchEvent(
      new CustomEvent<MonokActionBarActionDetail>('mk-action', {
        bubbles: true,
        composed: true,
        detail: { actionId: trimmed },
      })
    );
    return true;
  }

  private getCountPart(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="count"]');
    return el && el.closest(MONOK_ACTION_BAR_TAG) === this ? el : null;
  }

  private getClearParts(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="clear"]')).filter(
      (el) => el.closest(MONOK_ACTION_BAR_TAG) === this
    );
  }

  private getActionParts(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="action"]')).filter(
      (el) => el.closest(MONOK_ACTION_BAR_TAG) === this
    );
  }

  private formatCountLabel(count: number): string {
    const template = this.getAttribute('count-label');
    if (template && template.trim().length > 0) {
      return template.includes('{count}')
        ? template.replaceAll('{count}', String(count))
        : template;
    }
    return `${count} selected`;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const clearBtn = target.closest<HTMLElement>('[data-part="clear"]');
    if (clearBtn && clearBtn.closest(MONOK_ACTION_BAR_TAG) === this) {
      if ('disabled' in clearBtn && (clearBtn as HTMLButtonElement).disabled) return;
      if (clearBtn.getAttribute('aria-disabled') === 'true') return;
      this.clear();
      return;
    }

    const actionBtn = target.closest<HTMLElement>('[data-part="action"]');
    if (actionBtn && actionBtn.closest(MONOK_ACTION_BAR_TAG) === this) {
      if ('disabled' in actionBtn && (actionBtn as HTMLButtonElement).disabled) return;
      if (actionBtn.getAttribute('aria-disabled') === 'true') return;
      const actionId = actionBtn.getAttribute('data-action-id') ?? '';
      this.triggerAction(actionId);
    }
  };

  private syncState(): void {
    const count = this.selectedCount;
    const isOpen = count > 0;
    const isDisabled = this.disabled;

    this.setAttribute('data-scope', 'action-bar');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'region');
    }
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', 'Selection actions');
    }
    this.setAttribute('data-selected-count', String(count));
    this.setAttribute('data-open', String(isOpen));
    this.setAttribute('data-state', isOpen ? 'open' : 'closed');
    this.setAttribute('data-disabled', String(isDisabled));
    this.hidden = !isOpen;

    const countEl = this.getCountPart();
    if (countEl && countEl.children.length === 0) {
      const nextText = this.formatCountLabel(count);
      if (countEl.textContent !== nextText) {
        countEl.textContent = nextText;
      }
    }

    for (const btn of [...this.getClearParts(), ...this.getActionParts()]) {
      btn.setAttribute('data-scope', 'action-bar');
      if (isDisabled) {
        const alreadyDisabled =
          ('disabled' in btn && (btn as HTMLButtonElement).disabled) ||
          btn.getAttribute('aria-disabled') === 'true';
        if (!alreadyDisabled) {
          this.hostDisabledParts.add(btn);
        }
        btn.setAttribute('aria-disabled', 'true');
        if ('disabled' in btn) {
          (btn as HTMLButtonElement).disabled = true;
        }
      } else if (this.hostDisabledParts.has(btn)) {
        this.hostDisabledParts.delete(btn);
        btn.removeAttribute('aria-disabled');
        if ('disabled' in btn) {
          (btn as HTMLButtonElement).disabled = false;
        }
      }
    }
  }
}

export function registerMonokActionBar(): boolean {
  return defineCustomElementOnce(MONOK_ACTION_BAR_TAG, MonokActionBarElement);
}
