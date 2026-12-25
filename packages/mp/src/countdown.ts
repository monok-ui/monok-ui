export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  formatted: string;
  completed: boolean;
}

export interface CountdownSnapshot extends CountdownParts {
  remainingMs: number;
  running: boolean;
}

export interface CountdownOptions {
  /** Initial duration in milliseconds (clamped to >= 0). */
  durationMs: number;
  /** Format string supporting `DD`, `HH`, `mm`, `ss`, `SSS`. Defaults to `'HH:mm:ss'`. */
  format?: string;
  /** Starts in the running state immediately when true. Defaults to `false`. */
  autoStart?: boolean;
  /** Optional callback fired once when countdown reaches 0. */
  onFinish?: () => void;
  /** Optional callback fired whenever formatted snapshot changes. */
  onChange?: (snapshot: CountdownSnapshot) => void;
}

export interface CountdownModel {
  getSnapshot(): CountdownSnapshot;
  subscribe(listener: (snapshot: CountdownSnapshot) => void): () => void;
  start(): boolean;
  pause(): boolean;
  reset(nextDurationMs?: number): void;
  step(deltaMs: number): boolean;
}

const MS_SECOND = 1000;
const MS_MINUTE = 60 * MS_SECOND;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

function clampMs(ms: number): number {
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return Math.floor(ms);
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function pad3(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(3, '0');
}

/**
 * Pure zero-DOM millisecond countdown formatter (inspired by Vant 4 `van-count-down`).
 * When `format` omits `DD`, remaining days are folded into `HH` so >24h timers display accurately.
 */
export function formatCountdownTime(remainingMs: number, format = 'HH:mm:ss'): CountdownParts {
  const safeMs = clampMs(remainingMs);
  const days = Math.floor(safeMs / MS_DAY);
  const hoursInDay = Math.floor((safeMs % MS_DAY) / MS_HOUR);
  const totalHours = Math.floor(safeMs / MS_HOUR);
  const minutes = Math.floor((safeMs % MS_HOUR) / MS_MINUTE);
  const seconds = Math.floor((safeMs % MS_MINUTE) / MS_SECOND);
  const milliseconds = safeMs % MS_SECOND;

  const hasDaysToken = format.includes('DD');
  const formatted = format
    .replace(/DD/g, pad2(days))
    .replace(/HH/g, pad2(hasDaysToken ? hoursInDay : totalHours))
    .replace(/mm/g, pad2(minutes))
    .replace(/ss/g, pad2(seconds))
    .replace(/SSS/g, pad3(milliseconds));

  return {
    days,
    hours: hoursInDay,
    minutes,
    seconds,
    milliseconds,
    formatted,
    completed: safeMs === 0,
  };
}

/**
 * Pure zero-DOM deterministic countdown controller for uni-app, Mini-Programs,
 * React Native, and Web (no internal `setInterval`, safe for SSR and unit tests).
 * Drive progression explicitly with `step(deltaMs)` from `requestAnimationFrame` or host timers.
 */
export function createCountdownModel(options: CountdownOptions): CountdownModel {
  const format = options.format ?? 'HH:mm:ss';
  const listeners = new Set<(snapshot: CountdownSnapshot) => void>();

  let initialDurationMs = clampMs(options.durationMs);
  let remainingMs = initialDurationMs;
  let running = Boolean(options.autoStart) && remainingMs > 0;

  const getSnapshot = (): CountdownSnapshot => ({
    ...formatCountdownTime(remainingMs, format),
    remainingMs,
    running,
  });

  const notify = () => {
    const snapshot = getSnapshot();
    options.onChange?.(snapshot);
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      if (running || remainingMs <= 0) return false;
      running = true;
      notify();
      return true;
    },
    pause() {
      if (!running) return false;
      running = false;
      notify();
      return true;
    },
    reset(nextDurationMs) {
      if (nextDurationMs !== undefined) {
        initialDurationMs = clampMs(nextDurationMs);
      }
      remainingMs = initialDurationMs;
      running = false;
      notify();
    },
    step(deltaMs) {
      if (!running || remainingMs <= 0 || !Number.isFinite(deltaMs) || deltaMs <= 0) {
        return false;
      }
      const next = Math.max(0, remainingMs - Math.floor(deltaMs));
      if (next === remainingMs) return false;
      remainingMs = next;
      const justFinished = remainingMs === 0;
      if (justFinished) {
        running = false;
      }
      notify();
      if (justFinished) {
        options.onFinish?.();
      }
      return true;
    },
  };
}
