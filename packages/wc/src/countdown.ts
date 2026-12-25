import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_COUNTDOWN_TAG = 'mk-wc-countdown';

export interface MonokCountdownChangeDetail {
  remainingMs: number;
  formatted: string;
  running: boolean;
  completed: boolean;
}

export interface MonokCountdownFinishDetail {
  durationMs: number;
}

const MS_SECOND = 1000;
const MS_MINUTE = 60 * MS_SECOND;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

function clampNonNegativeInt(raw: string | number | null, fallback = 0): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.floor(parsed);
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

function pad3(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(3, '0');
}

function formatDuration(remainingMs: number, format: string): string {
  const safeMs = clampNonNegativeInt(remainingMs, 0);
  const days = Math.floor(safeMs / MS_DAY);
  const hoursInDay = Math.floor((safeMs % MS_DAY) / MS_HOUR);
  const totalHours = Math.floor(safeMs / MS_HOUR);
  const minutes = Math.floor((safeMs % MS_HOUR) / MS_MINUTE);
  const seconds = Math.floor((safeMs % MS_MINUTE) / MS_SECOND);
  const milliseconds = safeMs % MS_SECOND;
  const hasDaysToken = format.includes('DD');

  return format
    .replace(/DD/g, pad2(days))
    .replace(/HH/g, pad2(hasDaysToken ? hoursInDay : totalHours))
    .replace(/mm/g, pad2(minutes))
    .replace(/ss/g, pad2(seconds))
    .replace(/SSS/g, pad3(milliseconds));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-countdown>`.
 * Exposes `role="timer"`, tabular-nums formatted output, and `start()`, `pause()`,
 * `reset()`, and deterministic `step(deltaMs)` methods. Non-destructive when child
 * elements exist unless a dedicated `[data-part="value"]` or `[data-part="display"]`
 * node is provided.
 */
export class MonokCountdownElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['duration-ms', 'format', 'auto-start', 'interval-ms', 'label'];
  }

  private remaining = 0;
  private isRunning = false;
  private initialized = false;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private lastTickAt = 0;

  get durationMs(): number {
    return clampNonNegativeInt(this.getAttribute('duration-ms'), 0);
  }

  set durationMs(value: number) {
    this.setAttribute('duration-ms', String(clampNonNegativeInt(value, 0)));
  }

  get format(): string {
    return this.getAttribute('format') || 'HH:mm:ss';
  }

  set format(value: string) {
    this.setAttribute('format', value);
  }

  get intervalMs(): number {
    const raw = clampNonNegativeInt(this.getAttribute('interval-ms'), 1000);
    return Math.max(16, raw || 1000);
  }

  set intervalMs(value: number) {
    this.setAttribute('interval-ms', String(Math.max(16, clampNonNegativeInt(value, 1000))));
  }

  get autoStart(): boolean {
    return this.hasAttribute('auto-start') && this.getAttribute('auto-start') !== 'false';
  }

  get remainingMs(): number {
    return this.remaining;
  }

  get running(): boolean {
    return this.isRunning;
  }

  get completed(): boolean {
    return this.remaining === 0;
  }

  get formatted(): string {
    return formatDuration(this.remaining, this.format);
  }

  connectedCallback(): void {
    if (!this.initialized) {
      this.remaining = this.durationMs;
      this.initialized = true;
    }
    this.syncState();
    if (this.autoStart && this.remaining > 0) {
      this.start();
    }
  }

  disconnectedCallback(): void {
    this.clearTimer();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (name === 'duration-ms') {
      const nextMs = clampNonNegativeInt(newValue, 0);
      if (!this.isConnected) {
        this.remaining = nextMs;
        this.initialized = true;
        return;
      }
      this.reset(nextMs);
      if (this.autoStart && this.remaining > 0) {
        this.start();
      }
      return;
    }
    if (this.isConnected) {
      this.syncState();
    }
  }

  start(): boolean {
    if (!this.initialized) {
      this.remaining = this.durationMs;
      this.initialized = true;
    }
    if (this.isRunning || this.remaining <= 0) return false;
    this.isRunning = true;
    this.lastTickAt = Date.now();
    this.clearTimer();
    this.timerId = setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, now - this.lastTickAt);
      this.lastTickAt = now;
      this.step(delta);
    }, this.intervalMs);
    this.syncState();
    this.emitChange();
    return true;
  }

  pause(): boolean {
    if (!this.isRunning) return false;
    this.isRunning = false;
    this.clearTimer();
    this.syncState();
    this.emitChange();
    return true;
  }

  reset(nextDurationMs?: number): void {
    this.clearTimer();
    this.isRunning = false;
    this.initialized = true;
    this.remaining =
      nextDurationMs !== undefined
        ? clampNonNegativeInt(nextDurationMs, 0)
        : this.durationMs;
    this.syncState();
    this.emitChange();
  }

  step(deltaMs: number): boolean {
    if (!this.isRunning || this.remaining <= 0 || !Number.isFinite(deltaMs) || deltaMs <= 0) {
      return false;
    }
    const next = Math.max(0, this.remaining - Math.floor(deltaMs));
    if (next === this.remaining) return false;
    this.remaining = next;
    const justFinished = this.remaining === 0;
    if (justFinished) {
      this.isRunning = false;
      this.clearTimer();
    }
    this.syncState();
    this.emitChange();
    if (justFinished) {
      this.dispatchEvent(
        new CustomEvent<MonokCountdownFinishDetail>('mk-finish', {
          bubbles: true,
          composed: true,
          detail: { durationMs: this.durationMs },
        })
      );
    }
    return true;
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private getDisplayNode(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(
      '[data-part="value"], [data-part="display"]'
    );
    return candidate && candidate.closest(MONOK_COUNTDOWN_TAG) === this ? candidate : null;
  }

  private emitChange(): void {
    this.dispatchEvent(
      new CustomEvent<MonokCountdownChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: {
          remainingMs: this.remaining,
          formatted: this.formatted,
          running: this.isRunning,
          completed: this.completed,
        },
      })
    );
  }

  private syncState(): void {
    const formatted = this.formatted;
    const state = this.completed ? 'completed' : this.isRunning ? 'running' : 'paused';

    this.setAttribute('data-scope', 'countdown');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('role', 'timer');
    if (!this.hasAttribute('aria-live')) {
      this.setAttribute('aria-live', 'off');
    }
    this.setAttribute('data-state', state);
    this.setAttribute('data-formatted', formatted);

    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    const display = this.getDisplayNode();
    if (display) {
      display.setAttribute('data-scope', 'countdown');
      display.style.fontVariantNumeric = 'tabular-nums';
      display.textContent = formatted;
    } else if (this.children.length === 0) {
      this.style.fontVariantNumeric = 'tabular-nums';
      this.textContent = formatted;
    }
  }
}

export function registerMonokCountdown(): boolean {
  return defineCustomElementOnce(MONOK_COUNTDOWN_TAG, MonokCountdownElement);
}
