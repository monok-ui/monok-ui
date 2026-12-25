import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_FIELDSET_TAG = 'mk-wc-fieldset';

let nextFieldsetDescId = 0;

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

function splitIdList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-fieldset>`.
 * Strictly non-destructive: links host `[data-part="description"]` element(s)
 * via `aria-describedby` onto the inner `<fieldset>` while preserving any
 * hand-authored `aria-describedby` IDs, and cleanly synchronizes `disabled`.
 */
export class MonokFieldsetElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['disabled', 'label'];
  }

  private syncedDisabled = false;
  private linkedDescIds = new Set<string>();
  private previousTarget: HTMLElement | null = null;

  get disabled(): boolean {
    if (this.hasAttribute('disabled')) {
      return parseBoolAttr(this, 'disabled');
    }
    const fieldset = this.getFieldset();
    return fieldset ? fieldset.disabled : false;
  }

  set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Re-sync `aria-describedby`, `aria-label`, and `disabled` after dynamic DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getFieldset(): HTMLFieldSetElement | null {
    const fs = this.querySelector<HTMLFieldSetElement>('fieldset');
    if (fs && fs.closest(MONOK_FIELDSET_TAG) === this) return fs;
    return null;
  }

  private getDescriptions(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="description"]')).filter(
      (el) => el.closest(MONOK_FIELDSET_TAG) === this
    );
  }

  private ensureDescId(desc: HTMLElement): string {
    if (desc.id && desc.id.trim().length > 0) {
      return desc.id.trim();
    }
    nextFieldsetDescId += 1;
    const generated = `mk-wc-fieldset-desc-${nextFieldsetDescId}`;
    desc.id = generated;
    return generated;
  }

  private syncDescribedBy(target: HTMLElement, descriptions: HTMLElement[]): void {
    if (this.previousTarget && this.previousTarget !== target) {
      const stale = splitIdList(this.previousTarget.getAttribute('aria-describedby')).filter(
        (id) => !this.linkedDescIds.has(id)
      );
      if (stale.length > 0) {
        this.previousTarget.setAttribute('aria-describedby', stale.join(' '));
      } else {
        this.previousTarget.removeAttribute('aria-describedby');
      }
      this.linkedDescIds.clear();
    }

    const currentIds = splitIdList(target.getAttribute('aria-describedby')).filter(
      (id) => !this.linkedDescIds.has(id)
    );
    const nextLinked = new Set<string>();
    const merged = [...currentIds];

    for (const desc of descriptions) {
      const id = this.ensureDescId(desc);
      nextLinked.add(id);
      if (!merged.includes(id)) {
        merged.push(id);
      }
      desc.setAttribute('data-scope', 'fieldset');
    }

    if (merged.length > 0) {
      target.setAttribute('aria-describedby', merged.join(' '));
    } else if (this.linkedDescIds.size > 0) {
      target.removeAttribute('aria-describedby');
    }

    this.linkedDescIds = nextLinked;
    this.previousTarget = target;
  }

  private syncState(): void {
    const fieldset = this.getFieldset();
    const target: HTMLElement = fieldset ?? this;
    const descriptions = this.getDescriptions();
    const label = this.getAttribute('label')?.trim();

    this.setAttribute('data-scope', 'fieldset');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    if (fieldset) {
      fieldset.setAttribute('data-scope', 'fieldset');
      if (!fieldset.hasAttribute('data-part')) {
        fieldset.setAttribute('data-part', 'control');
      }
    } else if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }

    if (label && !target.hasAttribute('aria-label') && !target.hasAttribute('aria-labelledby')) {
      target.setAttribute('aria-label', label);
    }

    this.syncDescribedBy(target, descriptions);

    const hasHostDisabled = this.hasAttribute('disabled');
    let effectiveDisabled = false;

    if (hasHostDisabled) {
      effectiveDisabled = parseBoolAttr(this, 'disabled');
      if (fieldset) {
        fieldset.disabled = effectiveDisabled;
      }
      this.syncedDisabled = true;
    } else if (this.syncedDisabled) {
      if (fieldset) {
        fieldset.disabled = false;
      }
      this.syncedDisabled = false;
      effectiveDisabled = false;
    } else if (fieldset) {
      effectiveDisabled = fieldset.disabled;
    }

    this.setAttribute('data-disabled', String(effectiveDisabled));
    if (effectiveDisabled) {
      target.setAttribute('aria-disabled', 'true');
      this.setAttribute('aria-disabled', 'true');
    } else {
      target.removeAttribute('aria-disabled');
      if (target !== this) {
        this.removeAttribute('aria-disabled');
      }
    }
  }
}

export function registerMonokFieldset(): boolean {
  return defineCustomElementOnce(MONOK_FIELDSET_TAG, MonokFieldsetElement);
}
