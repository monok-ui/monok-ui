import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TIME_FIELD_TAG = 'mk-wc-time-field';

export type MonokTimeSegment = 'hour' | 'minute' | 'second';

export interface MonokTimeFieldChangeDetail {
  value: string;
  hour: number;
  minute: number;
  second: number;
  segment: MonokTimeSegment;
}

interface ParsedTime {
  hour: number;
  minute: number;
  second: number;
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

function wrapRange(value: number, maxInclusive: number): number {
  const span = maxInclusive + 1;
  return ((value % span) + span) % span;
}

function maxForSegment(segment: MonokTimeSegment): number {
  return segment === 'hour' ? 23 : 59;
}

function segmentLabel(segment: MonokTimeSegment): string {
  if (segment === 'hour') return 'Hour';
  if (segment === 'minute') return 'Minute';
  return 'Second';
}

function formatTime(h: number, m: number, s: number, includeSeconds: boolean): string {
  return includeSeconds ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(h)}:${pad2(m)}`;
}

/**
 * Strictly parse `HH:MM` or `HH:MM:SS` strings. Out-of-range components
 * (e.g. `25:00`, `12:60`) and malformed strings return `null` so callers
 * can ignore invalid input without resetting the current value.
 */
function parseTimeStrict(raw: string | null): ParsedTime | null {
  if (raw === null) return null;
  const trimmed = raw.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = match[3] !== undefined ? Number(match[3]) : 0;
  if (!Number.isInteger(h) || !Number.isInteger(m) || !Number.isInteger(s)) return null;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
  return { hour: h, minute: m, second: s };
}

function isSegmentName(raw: string | null): raw is MonokTimeSegment {
  return raw === 'hour' || raw === 'minute' || raw === 'second';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-time-field>`.
 * Strictly non-destructive enhancer for `[data-part="segment"][data-segment="hour|minute|second"]`
 * with RTL-mirrored ArrowLeft/ArrowRight navigation, ArrowUp/ArrowDown wrap, Home/End jumps,
 * two-digit numeric entry, `include-seconds` clamping of hidden `second` -> `hour`,
 * malformed `value` ignore (never resets to `09:00`), and `mk-change` CustomEvents.
 */
export class MonokTimeFieldElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'include-seconds', 'disabled', 'label'];
  }

  private attached = false;
  private initializedFromAttr = false;
  private reflectingValue = false;
  private hour = 9;
  private minute = 0;
  private second = 0;
  private activeSegment: MonokTimeSegment = 'hour';
  private pendingDigit = false;

  get includeSeconds(): boolean {
    return (
      this.hasAttribute('include-seconds') && this.getAttribute('include-seconds') !== 'false'
    );
  }

  set includeSeconds(next: boolean) {
    if (next) {
      this.setAttribute('include-seconds', '');
    } else {
      this.removeAttribute('include-seconds');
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

  get value(): string {
    return formatTime(this.hour, this.minute, this.second, this.includeSeconds);
  }

  set value(next: string) {
    const parsed = parseTimeStrict(next);
    if (!parsed) return;
    this.hour = parsed.hour;
    this.minute = parsed.minute;
    this.second = parsed.second;
    this.pendingDigit = false;
    this.reflectValueAttr();
    if (this.isConnected) {
      this.syncState();
    }
  }

  get currentSegment(): MonokTimeSegment {
    return this.resolveActiveSegment();
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('click', this.handleClick);
      this.addEventListener('focusin', this.handleFocusIn);
      this.attached = true;
    }

    if (!this.initializedFromAttr) {
      const parsed = parseTimeStrict(this.getAttribute('value'));
      if (parsed) {
        this.hour = parsed.hour;
        this.minute = parsed.minute;
        this.second = parsed.second;
      }
      this.initializedFromAttr = true;
    }

    this.clampActiveSegment(false);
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
      const parsed = parseTimeStrict(newValue);
      // Ignore malformed values completely — never reset to 09:00.
      if (!parsed) return;
      this.hour = parsed.hour;
      this.minute = parsed.minute;
      this.second = parsed.second;
      this.pendingDigit = false;
      this.initializedFromAttr = true;
      this.syncState();
      return;
    }

    if (name === 'include-seconds') {
      this.clampActiveSegment(true);
      this.syncState();
      return;
    }

    this.syncState();
  }

  /** Re-sync segment ARIA state, visibility, and text after external DOM changes. */
  refresh(): void {
    if (!this.isConnected) return;
    this.clampActiveSegment(false);
    this.syncState();
  }

  /** Programmatically step a segment by `1` or `-1` with wrap-around. */
  step(delta: -1 | 1, segment?: MonokTimeSegment): boolean {
    if (this.disabled) return false;
    const segments = this.getVisibleSegments();
    const target = segment && segments.includes(segment) ? segment : this.resolveActiveSegment();
    const prevValue = this.value;
    this.activeSegment = target;
    this.pendingDigit = false;
    this.applyDelta(target, delta);
    this.commitMutation(prevValue, target);
    return true;
  }

  private getVisibleSegments(): MonokTimeSegment[] {
    return this.includeSeconds ? ['hour', 'minute', 'second'] : ['hour', 'minute'];
  }

  private resolveActiveSegment(): MonokTimeSegment {
    const visible = this.getVisibleSegments();
    return visible.includes(this.activeSegment) ? this.activeSegment : 'hour';
  }

  private clampActiveSegment(moveFocus: boolean): void {
    const visible = this.getVisibleSegments();
    if (visible.includes(this.activeSegment)) return;

    const secondEl = this.findSegmentElement('second');
    const shouldMoveFocus =
      moveFocus &&
      typeof document !== 'undefined' &&
      secondEl !== null &&
      document.activeElement === secondEl;

    this.activeSegment = 'hour';
    this.pendingDigit = false;

    if (shouldMoveFocus) {
      this.findSegmentElement('hour')?.focus();
    }
  }

  private isRtl(): boolean {
    const dirHost = this.closest<HTMLElement>('[dir]');
    const dir =
      dirHost?.getAttribute('dir') ??
      (typeof document !== 'undefined' ? document.documentElement?.getAttribute('dir') : null);
    return dir?.toLowerCase() === 'rtl';
  }

  private getSegmentElements(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="segment"]')).filter(
      (el) => el.closest(MONOK_TIME_FIELD_TAG) === this
    );
  }

  private findSegmentElement(segment: MonokTimeSegment): HTMLElement | null {
    return (
      this.getSegmentElements().find((el) => el.getAttribute('data-segment') === segment) ?? null
    );
  }

  private findOwnSegment(target: EventTarget | null): {
    el: HTMLElement;
    segment: MonokTimeSegment;
  } | null {
    if (!(target instanceof Element)) return null;
    const el = target.closest<HTMLElement>('[data-part="segment"]');
    if (!el || el.closest(MONOK_TIME_FIELD_TAG) !== this) return null;
    const raw = el.getAttribute('data-segment');
    if (!isSegmentName(raw)) return null;
    if (raw === 'second' && !this.includeSeconds) return null;
    return { el, segment: raw };
  }

  private getSegmentValue(segment: MonokTimeSegment): number {
    if (segment === 'hour') return this.hour;
    if (segment === 'minute') return this.minute;
    return this.second;
  }

  private setSegmentValue(segment: MonokTimeSegment, value: number): void {
    if (segment === 'hour') this.hour = value;
    else if (segment === 'minute') this.minute = value;
    else this.second = value;
  }

  private applyDelta(segment: MonokTimeSegment, delta: -1 | 1): void {
    const max = maxForSegment(segment);
    this.setSegmentValue(segment, wrapRange(this.getSegmentValue(segment) + delta, max));
  }

  private applyDigit(segment: MonokTimeSegment, digit: number): void {
    const max = maxForSegment(segment);
    const current = this.getSegmentValue(segment);
    const candidate = this.pendingDigit ? current * 10 + digit : digit;
    const nextValue = candidate <= max ? candidate : digit;
    this.pendingDigit = !this.pendingDigit && candidate <= max && nextValue * 10 <= max;
    this.setSegmentValue(segment, nextValue);
  }

  private reflectValueAttr(): void {
    const formatted = this.value;
    if (this.getAttribute('value') === formatted) return;
    this.reflectingValue = true;
    try {
      this.setAttribute('value', formatted);
    } finally {
      this.reflectingValue = false;
    }
  }

  private commitMutation(prevValue: string, segment: MonokTimeSegment): void {
    this.reflectValueAttr();
    this.syncState();
    const nextValue = this.value;
    if (nextValue !== prevValue) {
      this.dispatchEvent(
        new CustomEvent<MonokTimeFieldChangeDetail>('mk-change', {
          bubbles: true,
          composed: true,
          detail: {
            value: nextValue,
            hour: this.hour,
            minute: this.minute,
            second: this.second,
            segment,
          },
        })
      );
    }
  }

  private readonly handleClick = (event: Event): void => {
    if (this.disabled) return;
    const found = this.findOwnSegment(event.target);
    if (!found) return;
    this.activeSegment = found.segment;
    this.pendingDigit = false;
    this.syncState();
    found.el.focus();
  };

  private readonly handleFocusIn = (event: Event): void => {
    const found = this.findOwnSegment(event.target);
    if (!found) return;
    if (this.activeSegment !== found.segment || this.pendingDigit) {
      this.activeSegment = found.segment;
      this.pendingDigit = false;
      this.syncState();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || event.isComposing || event.keyCode === 229) return;
    const found = this.findOwnSegment(event.target);
    if (!found) return;

    const visible = this.getVisibleSegments();
    const idx = Math.max(0, visible.indexOf(found.segment));
    const rtl = this.isRtl();

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const stepDir =
        event.key === 'ArrowRight' ? (rtl ? -1 : 1) : rtl ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(visible.length - 1, idx + stepDir));
      const nextSeg = visible[nextIdx]!;
      this.activeSegment = nextSeg;
      this.pendingDigit = false;
      this.syncState();
      this.findSegmentElement(nextSeg)?.focus();
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const nextSeg = event.key === 'Home' ? visible[0]! : visible[visible.length - 1]!;
      this.activeSegment = nextSeg;
      this.pendingDigit = false;
      this.syncState();
      this.findSegmentElement(nextSeg)?.focus();
      return;
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const prevValue = this.value;
      const delta: -1 | 1 = event.key === 'ArrowUp' ? 1 : -1;
      this.activeSegment = found.segment;
      this.pendingDigit = false;
      this.applyDelta(found.segment, delta);
      this.commitMutation(prevValue, found.segment);
      return;
    }

    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      const prevValue = this.value;
      this.activeSegment = found.segment;
      this.applyDigit(found.segment, Number(event.key));
      this.commitMutation(prevValue, found.segment);
    }
  };

  private syncState(): void {
    const includeSeconds = this.includeSeconds;
    const disabled = this.disabled;
    const active = this.resolveActiveSegment();
    const formatted = this.value;
    const dir = this.isRtl() ? 'rtl' : 'ltr';

    this.setAttribute('data-scope', 'time-field');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Time');
    }

    this.setAttribute('data-dir', dir);
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-include-seconds', String(includeSeconds));
    this.setAttribute('data-active-segment', active);
    this.setAttribute('data-value', formatted);

    for (const segEl of this.getSegmentElements()) {
      const raw = segEl.getAttribute('data-segment');
      if (!isSegmentName(raw)) continue;

      const isHidden = raw === 'second' && !includeSeconds;
      const val = this.getSegmentValue(raw);
      const padded = pad2(val);
      const isActive = !isHidden && raw === active;

      segEl.setAttribute('data-scope', 'time-field');
      if (!segEl.hasAttribute('role')) {
        segEl.setAttribute('role', 'spinbutton');
      }
      if (!segEl.hasAttribute('aria-label')) {
        segEl.setAttribute('aria-label', segmentLabel(raw));
      }
      segEl.setAttribute('aria-valuemin', '0');
      segEl.setAttribute('aria-valuemax', String(maxForSegment(raw)));
      segEl.setAttribute('aria-valuenow', String(val));
      segEl.setAttribute('aria-valuetext', padded);
      segEl.setAttribute('data-active', String(isActive));

      segEl.hidden = isHidden;
      if (isHidden) {
        segEl.setAttribute('aria-hidden', 'true');
        segEl.setAttribute('tabindex', '-1');
      } else {
        segEl.removeAttribute('aria-hidden');
        segEl.setAttribute('tabindex', disabled ? '-1' : isActive ? '0' : '-1');
      }

      if (disabled) {
        segEl.setAttribute('aria-disabled', 'true');
      } else {
        segEl.removeAttribute('aria-disabled');
      }

      if (segEl.children.length === 0) {
        segEl.textContent = padded;
      }
    }

    const secondSeparators = Array.from(
      this.querySelectorAll<HTMLElement>('[data-part="separator"][data-separator="second"]')
    ).filter((el) => el.closest(MONOK_TIME_FIELD_TAG) === this);
    for (const sep of secondSeparators) {
      sep.hidden = !includeSeconds;
      if (!includeSeconds) {
        sep.setAttribute('aria-hidden', 'true');
      } else {
        sep.removeAttribute('aria-hidden');
      }
    }
  }
}

export function registerMonokTimeField(): boolean {
  return defineCustomElementOnce(MONOK_TIME_FIELD_TAG, MonokTimeFieldElement);
}
