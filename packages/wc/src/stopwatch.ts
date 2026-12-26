import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_STOPWATCH_TAG = 'mk-wc-stopwatch';

export interface MonokStopwatchLap {
  index: number;
  totalMs: number;
  deltaMs: number;
}

export interface MonokStopwatchChangeDetail {
  elapsedMs: number;
  formatted: string;
  running: boolean;
  laps: MonokStopwatchLap[];
}

function clampNonNegativeMs(raw: string | number | null, fallback = 0): number {
  if (raw === null) return fallback;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.floor(parsed);
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/** Formats milliseconds as `MM:SS.cc` (centiseconds). */
export function formatMonokStopwatchMs(ms: number): string {
  const safeMs = clampNonNegativeMs(ms, 0);
  const totalSeconds = Math.floor(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((safeMs % 1000) / 10);
  return `${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-stopwatch>`.
 * Strictly non-destructive enhancer for `[data-part="display"]`, `[data-part="toggle"]`,
 * `[data-part="lap"]`, `[data-part="reset"]`, and `[data-part="laps"]`.
 * Exposes `start()`, `pause()`, `toggle()`, `lap()`, `reset()`, and `elapsedMs`;
 * formats `MM:SS.cc`, emits `mk-lap` `{ index, totalMs, deltaMs }` and `mk-change`,
 * cleans up interval on `disconnectedCallback`, and guards disconnected `attributeChangedCallback`.
 */
export class MonokStopwatchElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['elapsed-ms', 'interval-ms', 'disabled', 'auto-start', 'label'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private isRunning = false;
  private elapsed = 0;
  private lastTickAt = 0;
  private lastLapTotalMs = 0;
  private lapRecords: MonokStopwatchLap[] = [];
  private timerId: ReturnType<typeof setInterval> | null = null;

  get elapsedMs(): number {
    return this.elapsed;
  }

  set elapsedMs(value: number) {
    if (!Number.isFinite(value)) return;
    this.elapsed = clampNonNegativeMs(value, 0);
    this.reflectAttr('elapsed-ms', String(this.elapsed));
    if (this.isConnected) {
      this.syncState();
    }
  }

  get running(): boolean {
    return this.isRunning;
  }

  get formatted(): string {
    return formatMonokStopwatchMs(this.elapsed);
  }

  get laps(): MonokStopwatchLap[] {
    return this.lapRecords.map((entry) => ({ ...entry }));
  }

  get intervalMs(): number {
    const raw = clampNonNegativeMs(this.getAttribute('interval-ms'), 50);
    return Math.max(10, raw || 50);
  }

  set intervalMs(value: number) {
    if (!Number.isFinite(value)) return;
    this.setAttribute('interval-ms', String(Math.max(10, clampNonNegativeMs(value, 50))));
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

  get autoStart(): boolean {
    return this.hasAttribute('auto-start') && this.getAttribute('auto-start') !== 'false';
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }

    if (!this.initialized) {
      this.elapsed = clampNonNegativeMs(this.getAttribute('elapsed-ms'), 0);
      this.lastLapTotalMs = 0;
      this.initialized = true;
    }

    this.syncState();
    if (this.autoStart && !this.disabled) {
      this.start();
    }
  }

  disconnectedCallback(): void {
    this.clearTimer();
    this.isRunning = false;
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'elapsed-ms') {
      this.elapsed = clampNonNegativeMs(newValue, 0);
      this.initialized = true;
      this.syncState();
      return;
    }

    if (name === 'disabled' && this.disabled && this.isRunning) {
      this.pause();
      return;
    }

    if (name === 'interval-ms' && this.isRunning) {
      this.restartInterval();
    }

    this.syncState();
  }

  start(): boolean {
    if (this.disabled || this.isRunning) return false;
    if (!this.initialized) {
      this.elapsed = clampNonNegativeMs(this.getAttribute('elapsed-ms'), 0);
      this.initialized = true;
    }
    this.isRunning = true;
    this.lastTickAt = Date.now();
    this.restartInterval();
    this.syncState();
    this.emitChange();
    return true;
  }

  pause(): boolean {
    if (!this.isRunning) return false;
    this.isRunning = false;
    this.clearTimer();
    this.reflectAttr('elapsed-ms', String(this.elapsed));
    this.syncState();
    this.emitChange();
    return true;
  }

  toggle(): boolean {
    return this.isRunning ? this.pause() : this.start();
  }

  lap(): MonokStopwatchLap | null {
    if (this.disabled) return null;
    const totalMs = this.elapsed;
    const deltaMs = Math.max(0, totalMs - this.lastLapTotalMs);
    this.lastLapTotalMs = totalMs;
    const entry: MonokStopwatchLap = {
      index: this.lapRecords.length + 1,
      totalMs,
      deltaMs,
    };
    this.lapRecords.push(entry);
    this.appendLapNode(entry);
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokStopwatchLap>('mk-lap', {
        bubbles: true,
        composed: true,
        detail: { ...entry },
      })
    );
    this.emitChange();
    return { ...entry };
  }

  reset(): void {
    this.clearTimer();
    this.isRunning = false;
    this.elapsed = 0;
    this.lastLapTotalMs = 0;
    this.lapRecords = [];
    this.initialized = true;
    this.clearGeneratedLapNodes();
    this.reflectAttr('elapsed-ms', '0');
    this.syncState();
    this.emitChange();
  }

  private restartInterval(): void {
    this.clearTimer();
    this.timerId = setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, now - this.lastTickAt);
      this.lastTickAt = now;
      if (delta <= 0) return;
      this.elapsed += delta;
      this.reflectAttr('elapsed-ms', String(this.elapsed));
      this.syncState();
      this.emitChange();
    }, this.intervalMs);
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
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

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_STOPWATCH_TAG) === this ? el : null;
  }

  private appendLapNode(entry: MonokStopwatchLap): void {
    const lapsEl = this.getPart('laps');
    if (!lapsEl || typeof document === 'undefined') return;
    const tag = lapsEl.tagName === 'OL' || lapsEl.tagName === 'UL' ? 'li' : 'div';
    const row = document.createElement(tag);
    row.setAttribute('data-part', 'lap-item');
    row.setAttribute('data-mk-generated', 'true');
    row.setAttribute('data-lap-index', String(entry.index));
    row.style.fontVariantNumeric = 'tabular-nums';
    row.textContent = `#${entry.index} ${formatMonokStopwatchMs(entry.totalMs)} (+${formatMonokStopwatchMs(entry.deltaMs)})`;
    lapsEl.appendChild(row);
  }

  private clearGeneratedLapNodes(): void {
    const lapsEl = this.getPart('laps');
    if (!lapsEl) return;
    const generated = lapsEl.querySelectorAll('[data-mk-generated="true"]');
    for (const node of generated) {
      if (node.closest(MONOK_STOPWATCH_TAG) === this) {
        node.remove();
      }
    }
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const partEl = target.closest<HTMLElement>(
      '[data-part="toggle"], [data-part="lap"], [data-part="reset"]'
    );
    if (!partEl || partEl.closest(MONOK_STOPWATCH_TAG) !== this) return;
    const part = partEl.getAttribute('data-part');
    if (part === 'toggle') {
      this.toggle();
    } else if (part === 'lap') {
      this.lap();
    } else if (part === 'reset') {
      this.reset();
    }
  };

  private emitChange(): void {
    this.dispatchEvent(
      new CustomEvent<MonokStopwatchChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: {
          elapsedMs: this.elapsed,
          formatted: this.formatted,
          running: this.isRunning,
          laps: this.laps,
        },
      })
    );
  }

  private syncState(): void {
    const formatted = this.formatted;
    const disabled = this.disabled;

    this.setAttribute('data-scope', 'stopwatch');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', this.isRunning ? 'running' : 'paused');
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-formatted', formatted);
    this.setAttribute('data-elapsed-ms', String(this.elapsed));
    this.setAttribute('data-laps', String(this.lapRecords.length));

    const label = this.getAttribute('label')?.trim();
    const display = this.getPart('display');
    if (display) {
      display.setAttribute('data-scope', 'stopwatch');
      display.setAttribute('role', 'timer');
      if (!display.hasAttribute('aria-live')) {
        display.setAttribute('aria-live', 'off');
      }
      if (label && !display.hasAttribute('aria-label')) {
        display.setAttribute('aria-label', label);
      }
      display.style.fontVariantNumeric = 'tabular-nums';
      if (display.textContent !== formatted) {
        display.textContent = formatted;
      }
    } else {
      if (!this.hasAttribute('role')) {
        this.setAttribute('role', 'timer');
      }
      if (!this.hasAttribute('aria-live')) {
        this.setAttribute('aria-live', 'off');
      }
      if (label && !this.hasAttribute('aria-label')) {
        this.setAttribute('aria-label', label);
      }
      if (this.children.length === 0) {
        this.style.fontVariantNumeric = 'tabular-nums';
        this.textContent = formatted;
      }
    }

    const toggleBtn = this.getPart('toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(this.isRunning));
      toggleBtn.setAttribute('data-state', this.isRunning ? 'running' : 'paused');
      if ('disabled' in toggleBtn) {
        (toggleBtn as HTMLButtonElement).disabled = disabled;
      }
      if (toggleBtn.children.length === 0 && toggleBtn.getAttribute('data-auto-label') !== 'false') {
        const nextText = this.isRunning ? 'Pause' : 'Start';
        if (toggleBtn.textContent !== nextText) {
          toggleBtn.textContent = nextText;
        }
      }
    }

    const lapBtn = this.getPart('lap');
    if (lapBtn && 'disabled' in lapBtn) {
      (lapBtn as HTMLButtonElement).disabled = disabled;
    }

    const resetBtn = this.getPart('reset');
    if (resetBtn && 'disabled' in resetBtn) {
      (resetBtn as HTMLButtonElement).disabled = disabled;
    }
  }
}

export function registerMonokStopwatch(): boolean {
  return defineCustomElementOnce(MONOK_STOPWATCH_TAG, MonokStopwatchElement);
}
