import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COLOR_AREA_TAG = 'mk-wc-color-area';

export interface MonokColorAreaChangeDetail {
  x: number;
  y: number;
}

function clampUnit(raw: number, fallback: number): number {
  if (!Number.isFinite(raw)) return fallback;
  const clamped = Math.min(1, Math.max(0, raw));
  return Math.round(clamped * 1000) / 1000;
}

function parseUnitAttr(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return clampUnit(parsed, fallback);
}

function clampStep(raw: number, fallback: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.min(0.5, raw);
}

function parseStepAttr(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  return clampStep(parsed, fallback);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-color-area>`.
 * Strictly non-destructive 2D surface enhancer for `[data-part="thumb"]`.
 * Normalizes `x`/`y` in `[0, 1]` with `Number.isFinite` clamping, supports
 * `step` (`0.01`), `coarse-step` (`0.1`), `dir="ltr|rtl"`, and `disabled`.
 * Mirrors `ArrowLeft`/`ArrowRight` in RTL, handles `ArrowUp`/`ArrowDown`,
 * `Shift+Arrow` coarse stepping, `Home`/`End`, logical `insetInlineStart`/
 * `insetBlockEnd` positioning, `role="slider"`, `aria-valuemin/max/now/valuetext`,
 * emits `mk-change` `{ x, y }`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokColorAreaElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['x', 'y', 'step', 'coarse-step', 'dir', 'disabled'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private isDragging = false;
  private currentX = 0.5;
  private currentY = 0.5;

  get x(): number {
    return this.currentX;
  }

  set x(value: number) {
    if (!Number.isFinite(value)) return;
    this.applyPoint(value, this.currentY, false);
  }

  get y(): number {
    return this.currentY;
  }

  set y(value: number) {
    if (!Number.isFinite(value)) return;
    this.applyPoint(this.currentX, value, false);
  }

  get step(): number {
    return parseStepAttr(this.getAttribute('step'), 0.01);
  }

  set step(value: number) {
    if (!Number.isFinite(value) || value <= 0) return;
    this.setAttribute('step', String(clampStep(value, 0.01)));
  }

  get coarseStep(): number {
    return parseStepAttr(this.getAttribute('coarse-step'), 0.1);
  }

  set coarseStep(value: number) {
    if (!Number.isFinite(value) || value <= 0) return;
    this.setAttribute('coarse-step', String(clampStep(value, 0.1)));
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
    if (!this.initialized) {
      this.currentX = parseUnitAttr(this.getAttribute('x'), 0.5);
      this.currentY = parseUnitAttr(this.getAttribute('y'), 0.5);
      this.initialized = true;
    }

    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('pointerdown', this.handlePointerDown);
      this.addEventListener('pointermove', this.handlePointerMove);
      this.addEventListener('pointerup', this.handlePointerEnd);
      this.addEventListener('pointercancel', this.handlePointerEnd);
      this.attached = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('pointerdown', this.handlePointerDown);
      this.removeEventListener('pointermove', this.handlePointerMove);
      this.removeEventListener('pointerup', this.handlePointerEnd);
      this.removeEventListener('pointercancel', this.handlePointerEnd);
      this.attached = false;
    }
    this.isDragging = false;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'x') {
      this.currentX = parseUnitAttr(newValue, this.currentX);
    } else if (name === 'y') {
      this.currentY = parseUnitAttr(newValue, this.currentY);
    }

    this.syncState();
  }

  setPoint(x: number, y: number): boolean {
    if (this.disabled || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    return this.applyPoint(x, y, true);
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getEffectiveDir(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'rtl' || own === 'ltr') return own;
    const inherited =
      this.closest<HTMLElement>('[dir]')?.getAttribute('dir')?.trim().toLowerCase() ??
      (typeof document !== 'undefined'
        ? document.documentElement?.getAttribute('dir')?.trim().toLowerCase()
        : null);
    return inherited === 'rtl' ? 'rtl' : 'ltr';
  }

  private getThumb(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="thumb"]');
    return el && el.closest(MONOK_COLOR_AREA_TAG) === this ? el : null;
  }

  private reflectAttr(name: string, value: string): void {
    this.reflecting = true;
    try {
      if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private applyPoint(rawX: number, rawY: number, emitEvent: boolean): boolean {
    const nextX = clampUnit(rawX, this.currentX);
    const nextY = clampUnit(rawY, this.currentY);
    const changed = nextX !== this.currentX || nextY !== this.currentY;
    this.currentX = nextX;
    this.currentY = nextY;
    this.reflectAttr('x', String(nextX));
    this.reflectAttr('y', String(nextY));

    if (this.isConnected) {
      this.syncState();
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokColorAreaChangeDetail>('mk-change', {
          bubbles: true,
          composed: true,
          detail: { x: nextX, y: nextY },
        })
      );
    }

    return changed;
  }

  private updateFromPointer(event: PointerEvent): void {
    const rect = this.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawRatioX = (event.clientX - rect.left) / rect.width;
    const rawRatioY = 1 - (event.clientY - rect.top) / rect.height;
    const x = this.getEffectiveDir() === 'rtl' ? 1 - rawRatioX : rawRatioX;
    this.applyPoint(x, rawRatioY, true);
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.disabled) return;
    if (typeof event.button === 'number' && event.button !== 0) return;
    this.isDragging = true;
    if (typeof this.setPointerCapture === 'function') {
      try {
        this.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events without active pointer IDs
      }
    }
    this.getThumb()?.focus();
    this.updateFromPointer(event);
    this.syncState();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.isDragging || this.disabled) return;
    this.updateFromPointer(event);
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (typeof this.releasePointerCapture === 'function') {
      try {
        this.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events without active pointer IDs
      }
    }
    this.syncState();
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const target = event.target;
    const thumb = this.getThumb();
    if (!(target instanceof Element)) return;
    if (thumb && target !== thumb && !thumb.contains(target)) return;
    if (!thumb && target !== this) return;

    const delta = event.shiftKey ? this.coarseStep : this.step;
    const isRtl = this.getEffectiveDir() === 'rtl';

    let nextX = this.currentX;
    let nextY = this.currentY;
    let handled = true;

    switch (event.key) {
      case 'ArrowLeft':
        nextX += isRtl ? delta : -delta;
        break;
      case 'ArrowRight':
        nextX += isRtl ? -delta : delta;
        break;
      case 'ArrowUp':
        nextY += delta;
        break;
      case 'ArrowDown':
        nextY -= delta;
        break;
      case 'Home':
        nextX = 0;
        break;
      case 'End':
        nextX = 1;
        break;
      default:
        handled = false;
    }

    if (!handled) return;
    event.preventDefault();
    this.applyPoint(nextX, nextY, true);
  };

  private syncState(): void {
    const dir = this.getEffectiveDir();
    const isDisabled = this.disabled;
    const xPct = Math.round(this.currentX * 100);
    const yPct = Math.round(this.currentY * 100);

    this.setAttribute('data-scope', 'color-area');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-x', String(this.currentX));
    this.setAttribute('data-y', String(this.currentY));
    this.setAttribute('data-dir', dir);
    this.setAttribute('data-disabled', String(isDisabled));
    this.setAttribute('data-dragging', String(this.isDragging));

    const thumb = this.getThumb();
    if (thumb) {
      thumb.setAttribute('data-scope', 'color-area');
      thumb.setAttribute('role', 'slider');
      thumb.setAttribute('tabindex', isDisabled ? '-1' : '0');
      thumb.setAttribute('aria-valuemin', '0');
      thumb.setAttribute('aria-valuemax', '1');
      thumb.setAttribute('aria-valuenow', String(this.currentX));
      thumb.setAttribute('aria-valuetext', `${xPct}%, ${yPct}%`);
      if (isDisabled) {
        thumb.setAttribute('aria-disabled', 'true');
      } else {
        thumb.removeAttribute('aria-disabled');
      }
      thumb.style.insetInlineStart = `${this.currentX * 100}%`;
      thumb.style.insetBlockEnd = `${this.currentY * 100}%`;
    }
  }
}

export function registerMonokColorArea(): boolean {
  return defineCustomElementOnce(MONOK_COLOR_AREA_TAG, MonokColorAreaElement);
}
