import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_RATING_TAG = 'mk-wc-rating';

export interface MonokRatingChangeDetail {
  value: number;
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw || raw.trim() === '') return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseNonNegativeInt(raw: string | null, fallback: number): number {
  if (!raw || raw.trim() === '') return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-rating>`.
 * Strictly non-destructive: enhances existing `[role="radio"]` / `[data-part="star"]`
 * nodes into an accessible radio group supporting click and Arrow/Home/End keys
 * while respecting `readonly`, `disabled`, and `max` attributes.
 */
export class MonokRatingElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'default-value', 'max', 'readonly', 'disabled'];
  }

  private internalValue = 0;
  private controlled = false;
  private attached = false;

  private readonly handleClick = (event: Event) => {
    if (this.disabled || this.readOnly) return;
    const star = this.findOwnStarFromTarget(event.target);
    if (!star) return;
    this.select(this.getStarValue(star));
  };

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || this.readOnly || event.isComposing) return;
    const star = this.findOwnStarFromTarget(event.target);
    if (!star) return;

    const stars = this.getStars();
    if (stars.length === 0) return;
    const max = this.max;
    const current = this.value;

    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = Math.min(max, current + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = current <= 1 ? 1 : Math.max(1, current - 1);
    } else if (event.key === 'Home') {
      next = 1;
    } else if (event.key === 'End') {
      next = max;
    } else if (event.key === 'Enter' || event.key === ' ') {
      next = this.getStarValue(star);
    } else {
      return;
    }

    event.preventDefault();
    this.select(next);
    const targetStar = stars.find((el) => this.getStarValue(el) === next);
    if (targetStar && typeof targetStar.focus === 'function') {
      targetStar.focus();
    }
  };

  get max(): number {
    const stars = this.getStars();
    return parsePositiveInt(this.getAttribute('max'), stars.length > 0 ? stars.length : 5);
  }

  set max(val: number) {
    this.setAttribute('max', String(Math.max(1, Math.trunc(val))));
  }

  get readOnly(): boolean {
    return this.hasAttribute('readonly') && this.getAttribute('readonly') !== 'false';
  }

  set readOnly(val: boolean) {
    if (val) {
      this.setAttribute('readonly', '');
    } else {
      this.removeAttribute('readonly');
    }
    this.syncState();
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(val: boolean) {
    if (val) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
    this.syncState();
  }

  get value(): number {
    const raw = this.controlled
      ? parseNonNegativeInt(this.getAttribute('value'), 0)
      : this.internalValue;
    return Math.max(0, Math.min(this.max, raw));
  }

  set value(val: number) {
    this.controlled = true;
    const clamped = Math.max(0, Math.min(this.max, Math.trunc(val)));
    this.setAttribute('value', String(clamped));
    this.syncState();
  }

  connectedCallback(): void {
    if (this.hasAttribute('value')) {
      this.controlled = true;
      this.internalValue = Math.min(this.max, parseNonNegativeInt(this.getAttribute('value'), 0));
    } else if (this.hasAttribute('default-value')) {
      this.internalValue = Math.min(
        this.max,
        parseNonNegativeInt(this.getAttribute('default-value'), 0)
      );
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
    if (name === 'value' && newValue !== null) {
      this.controlled = true;
      this.internalValue = Math.min(this.max, parseNonNegativeInt(newValue, 0));
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  select(nextValue: number): boolean {
    if (this.disabled || this.readOnly) return false;
    const clamped = Math.max(0, Math.min(this.max, Math.trunc(nextValue)));
    if (clamped === this.value) return false;

    if (!this.controlled) {
      this.internalValue = clamped;
    }
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokRatingChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: { value: clamped },
      })
    );
    return true;
  }

  private getStars(): HTMLElement[] {
    return Array.from(
      this.querySelectorAll<HTMLElement>('[role="radio"], [data-part="star"]')
    ).filter((el) => el.closest(MONOK_RATING_TAG) === this);
  }

  private getStarValue(star: HTMLElement): number {
    const explicit = star.getAttribute('data-value') ?? star.getAttribute('value');
    if (explicit !== null) {
      const parsed = Number.parseInt(explicit, 10);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    return this.getStars().indexOf(star) + 1;
  }

  private findOwnStarFromTarget(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof HTMLElement)) return null;
    const candidate = target.closest<HTMLElement>('[role="radio"], [data-part="star"]');
    if (!candidate || candidate.closest(MONOK_RATING_TAG) !== this) return null;
    return candidate;
  }

  private syncState(): void {
    const stars = this.getStars();
    const max = this.max;
    const value = this.value;
    const readOnly = this.readOnly;
    const disabled = this.disabled;

    this.setAttribute('data-scope', 'rating');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('role', 'radiogroup');
    this.setAttribute('data-readonly', String(readOnly));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('aria-readonly', String(readOnly));
    if (disabled) {
      this.setAttribute('aria-disabled', 'true');
    } else {
      this.removeAttribute('aria-disabled');
    }

    let hasTabStop = false;
    stars.forEach((star, index) => {
      const starVal = this.getStarValue(star);
      const checked = starVal === value;
      const filled = starVal <= value;

      star.setAttribute('role', 'radio');
      star.setAttribute('data-scope', 'rating');
      if (!star.hasAttribute('data-part')) {
        star.setAttribute('data-part', 'star');
      }
      star.setAttribute('aria-checked', String(checked));
      star.setAttribute('aria-posinset', String(index + 1));
      star.setAttribute('aria-setsize', String(max));
      star.setAttribute('data-filled', String(filled));
      if (!star.hasAttribute('aria-label')) {
        star.setAttribute('aria-label', `${starVal} of ${max}`);
      }
      if (disabled) {
        star.setAttribute('tabindex', '-1');
      } else if (checked) {
        star.setAttribute('tabindex', '0');
        hasTabStop = true;
      } else {
        star.setAttribute('tabindex', '-1');
      }
    });

    if (!disabled && !hasTabStop && stars[0]) {
      stars[0].setAttribute('tabindex', '0');
    }
  }
}

export function registerMonokRating(): boolean {
  return defineCustomElementOnce(MONOK_RATING_TAG, MonokRatingElement);
}
