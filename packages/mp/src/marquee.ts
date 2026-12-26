export type MpMarqueeDirection = 'start' | 'end';

export interface MpMarqueeOptions {
  defaultPaused?: boolean;
  pauseOnHover?: boolean;
  reverse?: boolean;
  direction?: MpMarqueeDirection;
  speedPxPerSec?: number;
  repeatCount?: number;
  reducedMotion?: boolean;
  onPauseChange?: (paused: boolean) => void;
}

export interface MpMarqueeSnapshot {
  isPaused: boolean;
  isHovered: boolean;
  pauseOnHover: boolean;
  direction: MpMarqueeDirection;
  reverse: boolean;
  speedPxPerSec: number;
  repeatCount: number;
  reducedMotion: boolean;
  isEffectivelyRunning: boolean;
}

export interface MpMarqueeModel {
  getSnapshot(): MpMarqueeSnapshot;
  subscribe(listener: (snapshot: MpMarqueeSnapshot) => void): () => void;
  play(): boolean;
  pause(): boolean;
  toggle(): boolean;
  hoverEnter(): boolean;
  hoverLeave(): boolean;
  setPauseOnHover(next: boolean): boolean;
  setReverse(next: boolean): boolean;
  setReducedMotion(next: boolean): boolean;
  setDirection(next: MpMarqueeDirection): boolean;
  setSpeedPxPerSec(next: number): boolean;
  setRepeatCount(next: number): boolean;
}

function clampSpeed(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) return 48;
  return Math.min(400, Math.max(8, raw));
}

function clampRepeat(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw)) return 2;
  return Math.min(8, Math.max(1, Math.floor(raw)));
}

/**
 * Pure zero-DOM ES2022 continuous Marquee controller safe for uni-app and
 * WeChat Mini-Program runtimes. Mirrors playback, hover-pause, reverse,
 * reduced-motion, speed, and repeat clamping from `@monok-ui/core`.
 */
export function createMpMarqueeModel(
  options: MpMarqueeOptions = {}
): MpMarqueeModel {
  let isPaused = Boolean(options.defaultPaused);
  let isHovered = false;
  let pauseOnHover = options.pauseOnHover ?? true;
  let reverse = Boolean(options.reverse);
  let direction: MpMarqueeDirection = options.direction === 'end' ? 'end' : 'start';
  let speedPxPerSec = clampSpeed(options.speedPxPerSec);
  let repeatCount = clampRepeat(options.repeatCount);
  let reducedMotion = Boolean(options.reducedMotion);
  const listeners = new Set<(snapshot: MpMarqueeSnapshot) => void>();

  const getSnapshot = (): MpMarqueeSnapshot => {
    const effectivePaused = isPaused || reducedMotion || (pauseOnHover && isHovered);
    return {
      isPaused,
      isHovered,
      pauseOnHover,
      direction,
      reverse,
      speedPxPerSec,
      repeatCount,
      reducedMotion,
      isEffectivelyRunning: !effectivePaused,
    };
  };

  const emit = (pauseChanged = false): void => {
    if (pauseChanged) {
      options.onPauseChange?.(isPaused);
    }
    const snap = getSnapshot();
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
    play() {
      if (!isPaused) return false;
      isPaused = false;
      emit(true);
      return true;
    },
    pause() {
      if (isPaused) return false;
      isPaused = true;
      emit(true);
      return true;
    },
    toggle() {
      isPaused = !isPaused;
      emit(true);
      return isPaused;
    },
    hoverEnter() {
      if (isHovered) return false;
      isHovered = true;
      emit(false);
      return true;
    },
    hoverLeave() {
      if (!isHovered) return false;
      isHovered = false;
      emit(false);
      return true;
    },
    setPauseOnHover(next) {
      const normalized = Boolean(next);
      if (normalized === pauseOnHover) return false;
      pauseOnHover = normalized;
      emit(false);
      return true;
    },
    setReverse(next) {
      const normalized = Boolean(next);
      if (normalized === reverse) return false;
      reverse = normalized;
      emit(false);
      return true;
    },
    setReducedMotion(next) {
      const normalized = Boolean(next);
      if (normalized === reducedMotion) return false;
      reducedMotion = normalized;
      emit(false);
      return true;
    },
    setDirection(next) {
      const normalized: MpMarqueeDirection = next === 'end' ? 'end' : 'start';
      if (normalized === direction) return false;
      direction = normalized;
      emit(false);
      return true;
    },
    setSpeedPxPerSec(next) {
      const clamped = clampSpeed(next);
      if (clamped === speedPxPerSec) return false;
      speedPxPerSec = clamped;
      emit(false);
      return true;
    },
    setRepeatCount(next) {
      const clamped = clampRepeat(next);
      if (clamped === repeatCount) return false;
      repeatCount = clamped;
      emit(false);
      return true;
    },
  };
}
