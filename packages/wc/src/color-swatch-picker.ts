import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COLOR_SWATCH_PICKER_TAG = 'mk-wc-color-swatch-picker';

export interface MonokColorSwatchChangeDetail {
  value: string;
  label: string;
  index: number;
}

function normalizeHex(raw: string): string {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return raw.trim().toUpperCase();
}

function parseColumns(raw: string | null): number {
  if (!raw) return 4;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 4;
  return Math.max(1, Math.floor(parsed));
}

function readSwatchRawValue(el: HTMLElement): string {
  const dataVal = el.getAttribute('data-value');
  if (dataVal !== null) return dataVal;
  if (el instanceof HTMLButtonElement && el.value) return el.value;
  return el.getAttribute('value') ?? '';
}

function isSwatchOwnDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) return true;
  if (el.hasAttribute('disabled') && el.getAttribute('disabled') !== 'false') return true;
  return el.getAttribute('aria-disabled') === 'true';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-color-swatch-picker>`.
 * Strictly non-destructive enhancer for `[role="radiogroup"]` / `[data-part="swatch"]`
 * with RTL-mirrored `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown` (using `columns` attr),
 * `Home`/`End`, `Enter`/`Space`, `aria-checked`, `data-selected`, disabled skipping,
 * `mk-change` CustomEvents, and disconnected `attributeChangedCallback` guard.
 */
export class MonokColorSwatchPickerElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'columns', 'disabled', 'label'];
  }

  private attached = false;
  private initializedFromAttr = false;
  private reflectingValue = false;
  private selectedValue: string | null = null;
  private focusedIndex = 0;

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

  get columns(): number {
    return parseColumns(this.getAttribute('columns'));
  }

  set columns(next: number) {
    const safe = Math.max(1, Math.floor(Number.isFinite(next) ? next : 4));
    this.setAttribute('columns', String(safe));
  }

  get value(): string | null {
    return this.selectedValue;
  }

  set value(next: string | null) {
    this.selectedValue = next ? normalizeHex(next) : null;
    this.reflectValueAttr();
    if (this.isConnected) {
      this.syncState();
    }
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('click', this.handleClick);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attached = true;
    }

    if (!this.initializedFromAttr) {
      const attrVal = this.getAttribute('value');
      if (attrVal) {
        this.selectedValue = normalizeHex(attrVal);
      }
      const swatches = this.getSwatches();
      const firstSelectedIdx = this.selectedValue
        ? swatches.findIndex((el) => normalizeHex(readSwatchRawValue(el)) === this.selectedValue)
        : -1;
      const firstEnabledIdx = swatches.findIndex((el) => !isSwatchOwnDisabled(el));
      this.focusedIndex =
        firstSelectedIdx >= 0 && !isSwatchOwnDisabled(swatches[firstSelectedIdx]!)
          ? firstSelectedIdx
          : Math.max(0, firstEnabledIdx);
      this.initializedFromAttr = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;

    if (name === 'value') {
      if (this.reflectingValue) return;
      this.selectedValue = newValue ? normalizeHex(newValue) : null;
      const swatches = this.getSwatches();
      if (this.selectedValue) {
        const idx = swatches.findIndex(
          (el) => normalizeHex(readSwatchRawValue(el)) === this.selectedValue
        );
        if (idx >= 0 && !isSwatchOwnDisabled(swatches[idx]!)) {
          this.focusedIndex = idx;
        }
      }
      this.initializedFromAttr = true;
    }

    this.syncState();
  }

  /** Re-sync roving tabindex, RTL direction, and ARIA state after DOM updates. */
  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  /** Programmatically select a swatch by hex value (case-insensitive, 3- or 6-digit). */
  select(rawValue: string): boolean {
    if (this.disabled) return false;
    const normTarget = normalizeHex(rawValue);
    const swatches = this.getSwatches();
    const idx = swatches.findIndex((el) => normalizeHex(readSwatchRawValue(el)) === normTarget);
    if (idx < 0) return false;
    return this.selectAt(idx, swatches);
  }

  private isRtl(): boolean {
    const dirHost = this.closest<HTMLElement>('[dir]');
    const dir =
      dirHost?.getAttribute('dir') ??
      (typeof document !== 'undefined' ? document.documentElement?.getAttribute('dir') : null);
    return dir?.toLowerCase() === 'rtl';
  }

  private getSwatches(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="swatch"]')).filter(
      (el) => el.closest(MONOK_COLOR_SWATCH_PICKER_TAG) === this
    );
  }

  private findOwnSwatch(target: EventTarget | null): { el: HTMLElement; index: number } | null {
    if (!(target instanceof Element)) return null;
    const swatch = target.closest<HTMLElement>('[data-part="swatch"]');
    if (!swatch || swatch.closest(MONOK_COLOR_SWATCH_PICKER_TAG) !== this) return null;
    const swatches = this.getSwatches();
    const index = swatches.indexOf(swatch);
    return index >= 0 ? { el: swatch, index } : null;
  }

  private findNextEnabled(swatches: HTMLElement[], start: number, step: -1 | 1): number {
    let idx = start;
    for (let i = 0; i < swatches.length; i += 1) {
      idx += step;
      if (idx < 0 || idx >= swatches.length) return start;
      if (!isSwatchOwnDisabled(swatches[idx]!)) return idx;
    }
    return start;
  }

  private getSwatchLabel(el: HTMLElement, normValue: string): string {
    return (
      el.getAttribute('aria-label')?.trim() ||
      el.getAttribute('data-label')?.trim() ||
      el.textContent?.trim() ||
      normValue
    );
  }

  private reflectValueAttr(): void {
    this.reflectingValue = true;
    try {
      if (this.selectedValue) {
        if (this.getAttribute('value') !== this.selectedValue) {
          this.setAttribute('value', this.selectedValue);
        }
      } else {
        this.removeAttribute('value');
      }
    } finally {
      this.reflectingValue = false;
    }
  }

  private selectAt(idx: number, swatches: HTMLElement[]): boolean {
    if (this.disabled) return false;
    const swatch = swatches[idx];
    if (!swatch || isSwatchOwnDisabled(swatch)) return false;

    const norm = normalizeHex(readSwatchRawValue(swatch));
    const label = this.getSwatchLabel(swatch, norm);
    this.selectedValue = norm;
    this.focusedIndex = idx;
    this.reflectValueAttr();
    this.syncState();

    this.dispatchEvent(
      new CustomEvent<MonokColorSwatchChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: norm, label, index: idx },
      })
    );
    return true;
  }

  private readonly handleClick = (event: Event): void => {
    if (this.disabled) return;
    const found = this.findOwnSwatch(event.target);
    if (!found) return;
    const swatches = this.getSwatches();
    if (this.selectAt(found.index, swatches)) {
      found.el.focus();
    }
  };

  private readonly handleFocusIn = (event: Event): void => {
    const found = this.findOwnSwatch(event.target);
    if (!found || isSwatchOwnDisabled(found.el)) return;
    if (this.focusedIndex !== found.index) {
      this.focusedIndex = found.index;
      this.syncState();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const found = this.findOwnSwatch(event.target);
    if (!found) return;

    const swatches = this.getSwatches();
    if (swatches.length === 0) return;

    const cols = this.columns;
    const rtl = this.isRtl();
    let nextIdx = found.index;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextIdx = this.findNextEnabled(swatches, found.index, rtl ? -1 : 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      nextIdx = this.findNextEnabled(swatches, found.index, rtl ? 1 : -1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const target = Math.min(swatches.length - 1, found.index + cols);
      if (isSwatchOwnDisabled(swatches[target]!)) {
        const forward = this.findNextEnabled(swatches, target, 1);
        nextIdx = forward !== target ? forward : found.index;
      } else {
        nextIdx = target;
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const target = Math.max(0, found.index - cols);
      if (isSwatchOwnDisabled(swatches[target]!)) {
        const backward = this.findNextEnabled(swatches, target, -1);
        nextIdx = backward !== target ? backward : found.index;
      } else {
        nextIdx = target;
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = swatches.findIndex((el) => !isSwatchOwnDisabled(el));
      nextIdx = first >= 0 ? first : found.index;
    } else if (event.key === 'End') {
      event.preventDefault();
      for (let i = swatches.length - 1; i >= 0; i -= 1) {
        if (!isSwatchOwnDisabled(swatches[i]!)) {
          nextIdx = i;
          break;
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectAt(found.index, swatches);
      return;
    } else {
      return;
    }

    this.focusedIndex = nextIdx;
    this.syncState();
    swatches[nextIdx]?.focus();
  };

  private syncState(): void {
    const swatches = this.getSwatches();
    const disabled = this.disabled;
    const cols = this.columns;
    const dir = this.isRtl() ? 'rtl' : 'ltr';

    this.setAttribute('data-scope', 'color-swatch-picker');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'radiogroup');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Color swatches');
    }

    this.setAttribute('data-dir', dir);
    this.setAttribute('data-columns', String(cols));
    this.setAttribute('data-disabled', String(disabled));
    this.style.setProperty('--mk-swatch-columns', String(cols));
    if (this.selectedValue) {
      this.setAttribute('data-value', this.selectedValue);
    } else {
      this.removeAttribute('data-value');
    }

    // Resolve single roving tab-stop onto an enabled swatch.
    let activeIdx = this.focusedIndex;
    if (
      swatches.length === 0 ||
      activeIdx < 0 ||
      activeIdx >= swatches.length ||
      isSwatchOwnDisabled(swatches[activeIdx]!)
    ) {
      activeIdx = swatches.findIndex((el) => !isSwatchOwnDisabled(el));
    }
    this.focusedIndex = Math.max(0, activeIdx);

    swatches.forEach((swatch, idx) => {
      const norm = normalizeHex(readSwatchRawValue(swatch));
      const swatchDisabled = disabled || isSwatchOwnDisabled(swatch);
      const selected = this.selectedValue !== null && norm === this.selectedValue;

      swatch.setAttribute('data-scope', 'color-swatch-picker');
      if (!swatch.hasAttribute('role')) {
        swatch.setAttribute('role', 'radio');
      }
      if (swatch instanceof HTMLButtonElement && !swatch.hasAttribute('type')) {
        swatch.setAttribute('type', 'button');
      }
      if (!swatch.hasAttribute('aria-label') && !swatch.hasAttribute('aria-labelledby')) {
        const label = swatch.getAttribute('data-label')?.trim() || norm;
        if (label) {
          swatch.setAttribute('aria-label', label);
        }
      }

      swatch.setAttribute('aria-checked', String(selected));
      swatch.setAttribute('data-selected', String(selected));
      swatch.setAttribute('tabindex', swatchDisabled ? '-1' : idx === activeIdx ? '0' : '-1');

      if (swatchDisabled) {
        swatch.setAttribute('aria-disabled', 'true');
      } else {
        swatch.removeAttribute('aria-disabled');
      }
    });
  }
}

export function registerMonokColorSwatchPicker(): boolean {
  return defineCustomElementOnce(MONOK_COLOR_SWATCH_PICKER_TAG, MonokColorSwatchPickerElement);
}
