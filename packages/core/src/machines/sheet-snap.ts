/**
 * Pure Vaul-inspired Sheet snap-point & velocity-based dismissal resolver.
 * Keeps 120Hz continuous drag strictly on the UI thread (Reanimated / Animated / CSS)
 * while computing deterministic release targets across Web, RN, and mini-programs.
 */
export interface SnapPointResolutionInput {
  /** Ordered snap heights/ratios ascending, e.g. `[0.25, 0.5, 0.92]` (0..1 or px). */
  snapPoints: number[];
  /** Current active snap point index before drag started. */
  activeIndex: number;
  /** Current resting/drag offset relative to viewport or sheet bottom (positive = dragged downward toward close). */
  currentOffset: number;
  /** Downward release velocity in px/ms (positive = flicking down to close, negative = flicking up to expand). */
  velocityPxPerMs: number;
  /** Viewport height or container height used when `snapPoints` are normalized fractions (`<= 1`). */
  containerHeight: number;
  /** If true, high velocity advances at most 1 snap point instead of skipping straight across. */
  snapToSequentialPoint?: boolean;
  /** Whether dragging below the lowest snap point can dismiss the sheet. */
  dismissible?: boolean;
  /** Velocity threshold in px/ms that triggers a flick snap or dismiss. */
  velocityThreshold?: number;
}

export type SnapPointResult =
  | { action: 'dismiss' }
  | { action: 'snap'; index: number; value: number };

export function normalizeSnapHeight(point: number, containerHeight: number): number {
  if (point <= 1 && point > 0) return point * containerHeight;
  return point;
}

export function resolveSheetSnapRelease(input: SnapPointResolutionInput): SnapPointResult {
  const {
    snapPoints,
    activeIndex,
    currentOffset,
    velocityPxPerMs,
    containerHeight,
    snapToSequentialPoint = false,
    dismissible = true,
    velocityThreshold = 0.45,
  } = input;

  if (snapPoints.length === 0) {
    return dismissible && (currentOffset >= 56 || velocityPxPerMs >= velocityThreshold)
      ? { action: 'dismiss' }
      : { action: 'snap', index: 0, value: 0 };
  }

  const clampedIdx = Math.min(snapPoints.length - 1, Math.max(0, activeIndex));
  const heights = snapPoints.map((p) => normalizeSnapHeight(p, containerHeight));
  const currentHeight = Math.max(0, heights[clampedIdx]! - currentOffset);

  // Fast downward flick
  if (velocityPxPerMs >= velocityThreshold) {
    if (snapToSequentialPoint) {
      if (clampedIdx > 0) {
        return { action: 'snap', index: clampedIdx - 1, value: snapPoints[clampedIdx - 1]! };
      }
      return dismissible
        ? { action: 'dismiss' }
        : { action: 'snap', index: 0, value: snapPoints[0]! };
    }
    return dismissible
      ? { action: 'dismiss' }
      : { action: 'snap', index: 0, value: snapPoints[0]! };
  }

  // Fast upward flick
  if (velocityPxPerMs <= -velocityThreshold) {
    const nextIdx = snapToSequentialPoint
      ? Math.min(snapPoints.length - 1, clampedIdx + 1)
      : snapPoints.length - 1;
    return { action: 'snap', index: nextIdx, value: snapPoints[nextIdx]! };
  }

  // Dismiss if pulled past half of the lowest snap point
  const lowestHeight = heights[0]!;
  if (dismissible && currentHeight < lowestHeight * 0.5) {
    return { action: 'dismiss' };
  }

  // Otherwise snap to nearest point
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < heights.length; i += 1) {
    const dist = Math.abs(heights[i]! - currentHeight);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return { action: 'snap', index: bestIdx, value: snapPoints[bestIdx]! };
}
