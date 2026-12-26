export interface MpStickyElevationOptions {
  scrollTop: number;
  currentElevated: boolean;
  enterPx?: number;
  exitPx?: number;
}

export interface MpStickyHeaderOptions {
  enterPx?: number;
  exitPx?: number;
  defaultScrollTop?: number;
  onElevatedChange?: (elevated: boolean) => void;
}

export interface MpStickyHeaderSnapshot {
  scrollTop: number;
  elevated: boolean;
  enterPx: number;
  exitPx: number;
}

export interface MpStickyHeaderModel {
  getSnapshot(): MpStickyHeaderSnapshot;
  subscribe(listener: (snapshot: MpStickyHeaderSnapshot) => void): () => void;
  setScrollTop(next: number): boolean;
  setThresholds(enterPx: number, exitPx: number): boolean;
  reset(): boolean;
}

function safeNonNegative(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return fallback;
  return raw;
}

/**
 * Pure zero-DOM ES2022 asymmetric scroll hysteresis resolver safe for uni-app
 * and WeChat Mini-Program runtimes. Enters elevated state when
 * `scrollTop >= enterPx` (default `16`) and exits only when
 * `scrollTop <= exitPx` (default `8`, clamped to `<= enterPx`).
 */
export function resolveMpStickyElevation(options: MpStickyElevationOptions): boolean {
  const enterPx = safeNonNegative(options.enterPx, 16);
  const rawExitPx = safeNonNegative(options.exitPx, 8);
  const exitPx = Math.min(rawExitPx, enterPx);
  const scrollTop = safeNonNegative(options.scrollTop, 0);
  const current = Boolean(options.currentElevated);

  if (!current && scrollTop >= enterPx) {
    return true;
  }
  if (current && scrollTop <= exitPx) {
    return false;
  }
  return current;
}

/**
 * Pure zero-DOM ES2022 sticky header elevation controller with asymmetric
 * scroll hysteresis and subscription notifications.
 */
export function createMpStickyHeaderModel(
  options: MpStickyHeaderOptions = {}
): MpStickyHeaderModel {
  let enterPx = safeNonNegative(options.enterPx, 16);
  let exitPx = Math.min(safeNonNegative(options.exitPx, 8), enterPx);
  const initialScrollTop = safeNonNegative(options.defaultScrollTop, 0);
  let scrollTop = initialScrollTop;
  let elevated = resolveMpStickyElevation({
    scrollTop,
    currentElevated: false,
    enterPx,
    exitPx,
  });
  const listeners = new Set<(snapshot: MpStickyHeaderSnapshot) => void>();

  const getSnapshot = (): MpStickyHeaderSnapshot => ({
    scrollTop,
    elevated,
    enterPx,
    exitPx,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const recompute = (): void => {
    const nextElevated = resolveMpStickyElevation({
      scrollTop,
      currentElevated: elevated,
      enterPx,
      exitPx,
    });
    if (nextElevated !== elevated) {
      elevated = nextElevated;
      options.onElevatedChange?.(elevated);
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
    setScrollTop(next) {
      if (!Number.isFinite(next)) return false;
      const clamped = Math.max(0, next);
      if (clamped === scrollTop) return false;
      scrollTop = clamped;
      recompute();
      emit();
      return true;
    },
    setThresholds(nextEnterPx, nextExitPx) {
      if (!Number.isFinite(nextEnterPx) || !Number.isFinite(nextExitPx)) return false;
      const normalizedEnter = Math.max(0, nextEnterPx);
      const normalizedExit = Math.min(Math.max(0, nextExitPx), normalizedEnter);
      if (normalizedEnter === enterPx && normalizedExit === exitPx) return false;
      enterPx = normalizedEnter;
      exitPx = normalizedExit;
      recompute();
      emit();
      return true;
    },
    reset() {
      const targetElevated = resolveMpStickyElevation({
        scrollTop: initialScrollTop,
        currentElevated: false,
        enterPx,
        exitPx,
      });
      if (scrollTop === initialScrollTop && elevated === targetElevated) return false;
      const elevatedChanged = elevated !== targetElevated;
      scrollTop = initialScrollTop;
      elevated = targetElevated;
      if (elevatedChanged) {
        options.onElevatedChange?.(elevated);
      }
      emit();
      return true;
    },
  };
}
