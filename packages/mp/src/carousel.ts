export interface CarouselIndicator {
  index: number;
  active: boolean;
  label: string;
}

export interface CarouselSnapshot {
  index: number;
  count: number;
  loop: boolean;
  canPrev: boolean;
  canNext: boolean;
  indicators: CarouselIndicator[];
}

export interface CarouselOptions {
  /** Total number of slides (`>= 0`). */
  count: number;
  /** Initial active slide index. Defaults to `0`. */
  initialIndex?: number;
  /** Wrap around seamlessly at boundaries when true. Defaults to `true`. */
  loop?: boolean;
  /** Fraction of container width required to advance on slow drag release. Defaults to `0.25`. */
  threshold?: number;
  /** Velocity threshold (px/ms) to advance on quick flick. Defaults to `0.35`. */
  velocityThreshold?: number;
  /** Callback fired when active index changes. */
  onChange?: (index: number, previousIndex: number) => void;
}

export interface CarouselModel {
  getSnapshot(): CarouselSnapshot;
  subscribe(listener: (snapshot: CarouselSnapshot) => void): () => void;
  goTo(targetIndex: number): boolean;
  next(): boolean;
  prev(): boolean;
  setCount(nextCount: number): void;
  setLoop(nextLoop: boolean): void;
  /**
   * Resolve a horizontal swipe release to the next slide index.
   * Negative `deltaX` or `velocityX` (swiping left) advances forward (`next`).
   * Positive `deltaX` or `velocityX` (swiping right) moves backward (`prev`).
   */
  resolveSwipeRelease(deltaX: number, containerWidth: number, velocityX?: number): number;
}

function sanitizeCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.floor(count);
}

function normalizeIndex(index: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  const intIdx = Math.trunc(index);
  if (loop) {
    return ((intIdx % count) + count) % count;
  }
  return Math.max(0, Math.min(count - 1, intIdx));
}

/**
 * Pure zero-DOM indicator dot helper for carousels across uni-app, Mini-Programs,
 * React Native, and Web.
 */
export function getCarouselIndicators(count: number, activeIndex: number): CarouselIndicator[] {
  const safeCount = sanitizeCount(count);
  if (safeCount === 0) return [];
  const safeActive = normalizeIndex(activeIndex, safeCount, false);
  const indicators: CarouselIndicator[] = [];
  for (let i = 0; i < safeCount; i++) {
    indicators.push({
      index: i,
      active: i === safeActive,
      label: `Slide ${i + 1} of ${safeCount}`,
    });
  }
  return indicators;
}

/**
 * Pure zero-DOM carousel state controller with optional loop wrapping,
 * swipe-release resolution, and indicator dot metadata.
 */
export function createCarouselModel(options: CarouselOptions): CarouselModel {
  const listeners = new Set<(snapshot: CarouselSnapshot) => void>();
  const threshold =
    options.threshold !== undefined && Number.isFinite(options.threshold)
      ? Math.max(0.05, Math.min(0.95, options.threshold))
      : 0.25;
  const velocityThreshold =
    options.velocityThreshold !== undefined && Number.isFinite(options.velocityThreshold)
      ? Math.max(0.05, options.velocityThreshold)
      : 0.35;

  let count = sanitizeCount(options.count);
  let loop = options.loop ?? true;
  let index = normalizeIndex(options.initialIndex ?? 0, count, loop);

  const getSnapshot = (): CarouselSnapshot => ({
    index,
    count,
    loop,
    canPrev: count > 1 && (loop || index > 0),
    canNext: count > 1 && (loop || index < count - 1),
    indicators: getCarouselIndicators(count, index),
  });

  const notify = () => {
    const snapshot = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const commitIndex = (rawTarget: number): boolean => {
    if (count <= 0) return false;
    const nextIdx = normalizeIndex(rawTarget, count, loop);
    if (nextIdx === index) return false;
    const prevIdx = index;
    index = nextIdx;
    notify();
    options.onChange?.(index, prevIdx);
    return true;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    goTo(targetIndex) {
      return commitIndex(targetIndex);
    },
    next() {
      if (count <= 1) return false;
      return commitIndex(index + 1);
    },
    prev() {
      if (count <= 1) return false;
      return commitIndex(index - 1);
    },
    setCount(nextCount) {
      const cleanCount = sanitizeCount(nextCount);
      const nextIndex = normalizeIndex(index, cleanCount, false);
      const changed = cleanCount !== count || nextIndex !== index;
      const prevIdx = index;
      count = cleanCount;
      index = nextIndex;
      if (changed) {
        notify();
        if (prevIdx !== index) {
          options.onChange?.(index, prevIdx);
        }
      }
    },
    setLoop(nextLoop) {
      const clean = Boolean(nextLoop);
      if (clean === loop) return;
      loop = clean;
      notify();
    },
    resolveSwipeRelease(deltaX, containerWidth, velocityX = 0) {
      if (count <= 1) return index;
      const safeDelta = Number.isFinite(deltaX) ? deltaX : 0;
      const safeWidth = Number.isFinite(containerWidth) && containerWidth > 0 ? containerWidth : 0;
      const safeVel = Number.isFinite(velocityX) ? velocityX : 0;

      if (safeVel <= -velocityThreshold) {
        commitIndex(index + 1);
        return index;
      }
      if (safeVel >= velocityThreshold) {
        commitIndex(index - 1);
        return index;
      }
      if (safeWidth > 0) {
        const ratio = safeDelta / safeWidth;
        if (ratio <= -threshold) {
          commitIndex(index + 1);
        } else if (ratio >= threshold) {
          commitIndex(index - 1);
        }
      }
      return index;
    },
  };
}
