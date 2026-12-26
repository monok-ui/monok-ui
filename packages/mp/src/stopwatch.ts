export interface MpStopwatchLap {
  index: number;
  totalMs: number;
  deltaMs: number;
  formattedTotal: string;
  formattedDelta: string;
}

export interface MpStopwatchOptions {
  initialElapsedMs?: number;
  maxLaps?: number;
  onChange?: (snapshot: MpStopwatchSnapshot) => void;
  onLap?: (lap: MpStopwatchLap) => void;
}

export interface MpStopwatchSnapshot {
  elapsedMs: number;
  formatted: string;
  running: boolean;
  laps: MpStopwatchLap[];
  lastDeltaMs: number;
}

export interface MpStopwatchModel {
  getSnapshot(): MpStopwatchSnapshot;
  subscribe(listener: (snapshot: MpStopwatchSnapshot) => void): () => void;
  start(): boolean;
  pause(): boolean;
  toggle(): boolean;
  step(deltaMs: number): boolean;
  lap(): MpStopwatchLap;
  reset(): void;
}

function clampNonNegativeMs(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value);
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/**
 * Pure zero-DOM millisecond stopwatch formatter (`MM:SS.cc`).
 * Non-finite and negative inputs clamp safely to `00:00.00`.
 */
export function formatMpStopwatchMs(ms: number): string {
  const safeMs = clampNonNegativeMs(ms);
  const totalSeconds = Math.floor(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((safeMs % 1000) / 10);
  return `${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`;
}

/**
 * Pure zero-DOM deterministic stopwatch controller safe for uni-app and WeChat
 * Mini-Program runtimes. Uses explicit `step(deltaMs)` progression with zero
 * internal `setInterval`, lap deltas, max-lap retention, and safe `reset()`.
 */
export function createMpStopwatchModel(
  options: MpStopwatchOptions = {}
): MpStopwatchModel {
  const maxLaps =
    options.maxLaps !== undefined && Number.isFinite(options.maxLaps) && options.maxLaps > 0
      ? Math.floor(options.maxLaps)
      : Number.POSITIVE_INFINITY;

  let elapsedMs = clampNonNegativeMs(options.initialElapsedMs);
  let running = false;
  let lastLapTotalMs = 0;
  let lastDeltaMs = 0;
  let laps: MpStopwatchLap[] = [];
  let nextLapIndex = 1;

  const listeners = new Set<(snapshot: MpStopwatchSnapshot) => void>();

  const getSnapshot = (): MpStopwatchSnapshot => ({
    elapsedMs,
    formatted: formatMpStopwatchMs(elapsedMs),
    running,
    laps: laps.map((entry) => ({ ...entry })),
    lastDeltaMs,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    options.onChange?.(snap);
    for (const listener of Array.from(listeners)) {
      listener(snap);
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
      if (running) return false;
      running = true;
      emit();
      return true;
    },
    pause() {
      if (!running) return false;
      running = false;
      emit();
      return true;
    },
    toggle() {
      if (running) {
        running = false;
      } else {
        running = true;
      }
      emit();
      return running;
    },
    step(deltaMs) {
      if (!running || !Number.isFinite(deltaMs) || deltaMs <= 0) return false;
      const inc = Math.floor(deltaMs);
      if (inc <= 0) return false;
      elapsedMs += inc;
      emit();
      return true;
    },
    lap() {
      const totalMs = elapsedMs;
      const deltaMs = Math.max(0, totalMs - lastLapTotalMs);
      lastLapTotalMs = totalMs;
      lastDeltaMs = deltaMs;
      const entry: MpStopwatchLap = {
        index: nextLapIndex++,
        totalMs,
        deltaMs,
        formattedTotal: formatMpStopwatchMs(totalMs),
        formattedDelta: formatMpStopwatchMs(deltaMs),
      };
      laps.push(entry);
      if (laps.length > maxLaps) {
        laps = laps.slice(laps.length - maxLaps);
      }
      options.onLap?.({ ...entry });
      emit();
      return { ...entry };
    },
    reset() {
      elapsedMs = 0;
      running = false;
      lastLapTotalMs = 0;
      lastDeltaMs = 0;
      laps = [];
      nextLapIndex = 1;
      emit();
    },
  };
}
