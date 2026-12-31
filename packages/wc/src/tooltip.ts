import type { FloatingSide } from '@monok-ui/core';
import { createPopupBinding } from '@monok-ui/dom';
import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

const SIDES = new Set(['top', 'bottom', 'left', 'right']);

export const MONOK_TOOLTIP_TAG = 'mk-wc-tooltip';

export interface MonokTooltipOpenChangeDetail {
  open: boolean;
}

let tooltipIdCounter = 0;

function mergeDescribedBy(el: HTMLElement, id: string, add: boolean): void {
  const existing = (el.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part !== id);

  if (add) {
    existing.push(id);
  }

  if (existing.length > 0) {
    el.setAttribute('aria-describedby', existing.join(' '));
  } else {
    el.removeAttribute('aria-describedby');
  }
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-tooltip>`.
 * Strictly non-destructive: enhances existing `[data-part="trigger"]` and
 * `[data-part="content"]` / `[role="tooltip"]` nodes in place. Opens on
 * hover/pointerenter/focusin, hides on leave/blur/Escape, and links
 * `aria-describedby` cleanly without clobbering existing description IDs.
 *
 * @attr {boolean} open - Sets the state from outside. It then changes only when you change this attribute.
 * @attr {boolean} disabled - Never shows the tooltip.
 * @attr {'top' | 'right' | 'bottom' | 'left'} placement - Preferred side. Flips when there is no room. Above the trigger by default.
 * @fires {MonokTooltipOpenChangeDetail} mk-open-change - It appeared or disappeared, or should when you set `open` yourself.
 * @part trigger - The element the tooltip describes. Without it, the first element that is not the content.
 * @part content - The text of the tooltip.
 * @method {() => void} show - Shows the tooltip, unless it is disabled.
 * @method {() => void} hide - Hides the tooltip.
 */
export class MonokTooltipElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['open', 'disabled', 'placement'];
  }

  private internalOpen = false;
  private controlled = false;
  private attached = false;
  private generatedId: string | null = null;
  private popup: { element: HTMLElement; binding: ReturnType<typeof createPopupBinding> } | null = null;

  private readonly handleShow = () => {
    if (this.disabled) return;
    this.setOpenState(true);
  };

  private readonly handleHide = () => {
    this.setOpenState(false);
  };

  private readonly handleFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget;
    if (related instanceof Node && this.contains(related)) return;
    this.setOpenState(false);
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && this.open) {
      event.preventDefault();
      this.setOpenState(false);
    }
  };

  get open(): boolean {
    if (this.controlled) {
      return this.hasAttribute('open') && this.getAttribute('open') !== 'false';
    }
    return this.internalOpen;
  }

  set open(next: boolean) {
    this.controlled = true;
    if (next) {
      this.setAttribute('open', '');
    } else {
      this.removeAttribute('open');
    }
    this.syncState();
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(value: boolean) {
    if (value) {
      this.setAttribute('disabled', '');
      if (!this.controlled) {
        this.internalOpen = false;
      }
    } else {
      this.removeAttribute('disabled');
    }
    this.syncState();
  }

  connectedCallback(): void {
    if (this.hasAttribute('open')) {
      this.controlled = true;
      this.internalOpen = this.getAttribute('open') !== 'false';
    }

    if (!this.attached) {
      this.addEventListener('pointerenter', this.handleShow);
      this.addEventListener('mouseenter', this.handleShow);
      this.addEventListener('pointerleave', this.handleHide);
      this.addEventListener('mouseleave', this.handleHide);
      this.addEventListener('focusin', this.handleShow);
      this.addEventListener('focusout', this.handleFocusOut);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('pointerenter', this.handleShow);
      this.removeEventListener('mouseenter', this.handleShow);
      this.removeEventListener('pointerleave', this.handleHide);
      this.removeEventListener('mouseleave', this.handleHide);
      this.removeEventListener('focusin', this.handleShow);
      this.removeEventListener('focusout', this.handleFocusOut);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
    this.releasePopup();
  }

  attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
    if (name === 'open') {
      this.controlled = true;
      this.internalOpen = newValue !== null && newValue !== 'false';
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  show(): void {
    if (this.disabled) return;
    this.setOpenState(true);
  }

  hide(): void {
    this.setOpenState(false);
  }

  private setOpenState(next: boolean): void {
    if (next === this.open) return;
    if (!this.controlled) {
      this.internalOpen = next;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokTooltipOpenChangeDetail>('mk-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: next },
      })
    );
  }

  private releasePopup(): void {
    this.popup?.binding.destroy();
    this.popup = null;
  }

  /** Positions the open tooltip on screen, so no scrolling panel can cut it off. */
  private syncPopup(content: HTMLElement, trigger: HTMLElement | null, isOpen: boolean): void {
    if (this.popup && this.popup.element !== content) this.releasePopup();
    if (!isOpen || !trigger) {
      this.releasePopup();
      return;
    }
    content.setAttribute('data-floating', '');
    this.popup ??= { element: content, binding: createPopupBinding(content) };
    const side = (this.getAttribute('placement') ?? 'top').split('-')[0]!;
    this.popup.binding.update({
      id: content.id,
      kind: 'tooltip',
      open: true,
      anchor: trigger,
      placement: {
        side: (SIDES.has(side) ? side : 'top') as FloatingSide,
        align: 'center',
        sideOffset: 8,
      },
      onRequestClose: () => this.setOpenState(false),
    });
  }

  private getContent(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="content"], [role="tooltip"]');
    return candidate && candidate.closest(MONOK_TOOLTIP_TAG) === this ? candidate : null;
  }

  private getTrigger(content: HTMLElement | null): HTMLElement | null {
    const explicit = this.querySelector<HTMLElement>('[data-part="trigger"]');
    if (explicit && explicit.closest(MONOK_TOOLTIP_TAG) === this) return explicit;
    for (const child of Array.from(this.children)) {
      if (child instanceof HTMLElement && child !== content) {
        return child;
      }
    }
    return null;
  }

  private ensureContentId(content: HTMLElement): string {
    if (content.id) return content.id;
    if (!this.generatedId) {
      tooltipIdCounter += 1;
      this.generatedId = `mk-wc-tooltip-${tooltipIdCounter}`;
    }
    content.id = this.generatedId;
    return content.id;
  }

  private syncState(): void {
    const isOpen = !this.disabled && this.open;
    const state = isOpen ? 'open' : 'closed';
    const content = this.getContent();
    const trigger = this.getTrigger(content);
    const placement = this.getAttribute('placement');

    this.setAttribute('data-scope', 'tooltip');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);
    this.setAttribute('data-disabled', String(this.disabled));

    if (content) {
      const contentId = this.ensureContentId(content);
      content.setAttribute('data-scope', 'tooltip');
      if (!content.hasAttribute('data-part')) {
        content.setAttribute('data-part', 'content');
      }
      if (!content.hasAttribute('role')) {
        content.setAttribute('role', 'tooltip');
      }
      content.setAttribute('data-state', state);
      if (placement) {
        content.setAttribute('data-placement', placement);
      }
      content.hidden = !isOpen;
      this.syncPopup(content, trigger, isOpen);

      if (trigger) {
        trigger.setAttribute('data-scope', 'tooltip');
        trigger.setAttribute('data-state', state);
        mergeDescribedBy(trigger, contentId, isOpen);
      }
    } else if (trigger) {
      trigger.setAttribute('data-scope', 'tooltip');
      trigger.setAttribute('data-state', state);
    }
  }
}

export function registerMonokTooltip(): boolean {
  return defineCustomElementOnce(MONOK_TOOLTIP_TAG, MonokTooltipElement);
}
