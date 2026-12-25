import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_READ_MORE_TAG = 'mk-wc-read-more';

export interface MonokReadMoreToggleDetail {
  expanded: boolean;
}

let nextReadMoreContentId = 0;

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

function parseLinesAttr(value: string | null): number {
  if (!value) return 3;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 3;
  return parsed;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-read-more>`.
 * Strictly non-destructive: toggles the `expanded` attribute, links
 * `[data-part="trigger"]` to `[data-part="content"]` via `aria-expanded`
 * and `aria-controls`, applies line-clamp inline styles only while collapsed,
 * and emits `mk-toggle` without replacing child DOM nodes.
 */
export class MonokReadMoreElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['expanded', 'lines', 'expand-label', 'collapse-label', 'disabled'];
  }

  private attached = false;
  private appliedClamp = false;
  private clampedContent: HTMLElement | null = null;

  get expanded(): boolean {
    return parseBoolAttr(this, 'expanded');
  }

  set expanded(next: boolean) {
    if (!this.isConnected) {
      if (next) this.setAttribute('expanded', '');
      else this.removeAttribute('expanded');
      return;
    }
    this.setExpanded(next);
  }

  get lines(): number {
    return parseLinesAttr(this.getAttribute('lines'));
  }

  set lines(next: number) {
    const safe = Number.isFinite(next) ? Math.max(1, Math.floor(next)) : 3;
    this.setAttribute('lines', String(safe));
  }

  get disabled(): boolean {
    return parseBoolAttr(this, 'disabled');
  }

  set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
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

  /** Toggle expanded state when enabled, emitting `mk-toggle`. */
  toggle(): boolean {
    if (this.disabled) return this.expanded;
    const next = !this.expanded;
    this.setExpanded(next);
    return next;
  }

  /** Explicitly set expanded state when enabled, emitting `mk-toggle` on change. */
  setExpanded(next: boolean): void {
    if (this.disabled && next !== this.expanded) return;
    const changed = next !== this.expanded;
    if (next) {
      this.setAttribute('expanded', '');
    } else {
      this.removeAttribute('expanded');
    }
    if (this.isConnected) {
      this.syncState();
    }
    if (changed) {
      this.dispatchEvent(
        new CustomEvent<MonokReadMoreToggleDetail>('mk-toggle', {
          bubbles: true,
          composed: true,
          detail: { expanded: next },
        })
      );
    }
  }

  /** Re-sync ARIA linkage, labels, and line-clamp styles after dynamic DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getTrigger(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="trigger"]');
    return candidate && candidate.closest(MONOK_READ_MORE_TAG) === this ? candidate : null;
  }

  private getContent(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="content"]');
    return candidate && candidate.closest(MONOK_READ_MORE_TAG) === this ? candidate : null;
  }

  private ensureContentId(content: HTMLElement): string {
    if (content.id && content.id.trim().length > 0) {
      return content.id.trim();
    }
    nextReadMoreContentId += 1;
    const generated = `mk-wc-read-more-content-${nextReadMoreContentId}`;
    content.id = generated;
    return generated;
  }

  private clearClampStyles(target: HTMLElement): void {
    target.style.removeProperty('display');
    target.style.removeProperty('-webkit-box-orient');
    target.style.removeProperty('-webkit-line-clamp');
    target.style.removeProperty('line-clamp');
    target.style.removeProperty('overflow');
  }

  private readonly handleClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const trigger = target.closest<HTMLElement>('[data-part="trigger"]');
    if (!trigger || trigger.closest(MONOK_READ_MORE_TAG) !== this) return;
    if (this.disabled) return;
    this.toggle();
  };

  private syncState(): void {
    const expanded = this.expanded;
    const disabled = this.disabled;
    const lines = this.lines;
    const state = expanded ? 'expanded' : 'collapsed';

    this.setAttribute('data-scope', 'read-more');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-expanded', String(expanded));
    this.setAttribute('data-state', state);
    this.setAttribute('data-disabled', String(disabled));
    this.style.setProperty('--mk-read-more-lines', String(lines));

    const content = this.getContent();
    if (this.clampedContent && this.clampedContent !== content && this.appliedClamp) {
      this.clearClampStyles(this.clampedContent);
      this.clampedContent = null;
      this.appliedClamp = false;
    }

    let contentId = '';
    if (content) {
      content.setAttribute('data-scope', 'read-more');
      content.setAttribute('data-state', state);
      contentId = this.ensureContentId(content);

      if (!expanded) {
        content.style.setProperty('display', '-webkit-box');
        content.style.setProperty('-webkit-box-orient', 'vertical');
        content.style.setProperty('-webkit-line-clamp', String(lines));
        content.style.setProperty('line-clamp', String(lines));
        content.style.setProperty('overflow', 'hidden');
        this.appliedClamp = true;
        this.clampedContent = content;
      } else if (this.appliedClamp) {
        this.clearClampStyles(content);
        this.appliedClamp = false;
        this.clampedContent = null;
      }
    }

    const trigger = this.getTrigger();
    if (trigger) {
      trigger.setAttribute('data-scope', 'read-more');
      trigger.setAttribute('data-state', state);
      trigger.setAttribute('aria-expanded', String(expanded));
      if (contentId) {
        trigger.setAttribute('aria-controls', contentId);
      }
      if (disabled) {
        trigger.setAttribute('aria-disabled', 'true');
      } else {
        trigger.removeAttribute('aria-disabled');
      }
      if (trigger instanceof HTMLButtonElement) {
        trigger.disabled = disabled;
      }

      const expandLabel = this.getAttribute('expand-label');
      const collapseLabel = this.getAttribute('collapse-label');
      if (expanded && collapseLabel !== null) {
        trigger.textContent = collapseLabel;
      } else if (!expanded && expandLabel !== null) {
        trigger.textContent = expandLabel;
      }
    }
  }
}

export function registerMonokReadMore(): boolean {
  return defineCustomElementOnce(MONOK_READ_MORE_TAG, MonokReadMoreElement);
}
