/**
 * Pure zero-DOM FloatingBubble magnetic edge-snap & viewport clamping math (Vant 4 inspired).
 * Continuous pointer drag runs strictly on the UI thread / CSS transform / Animated.Value;
 * this resolver computes clamped bounds and magnetic release targets on pointer/touch end.
 */
export interface BubbleBounds {
  width: number;
  height: number;
  bubbleSize: number;
  gap?: number;
}

export interface BubblePoint {
  x: number;
  y: number;
}

export type BubbleMagneticAxis = 'x' | 'y' | 'none';

export function clampBubblePoint(point: BubblePoint, bounds: BubbleBounds): BubblePoint {
  const rawGap = bounds.gap ?? 16;
  const gap = Number.isFinite(rawGap) ? Math.max(0, rawGap) : 16;
  const width = Number.isFinite(bounds.width) ? bounds.width : 0;
  const height = Number.isFinite(bounds.height) ? bounds.height : 0;
  const bubbleSize = Number.isFinite(bounds.bubbleSize) ? Math.max(0, bounds.bubbleSize) : 0;
  const maxX = Math.max(gap, width - bubbleSize - gap);
  const maxY = Math.max(gap, height - bubbleSize - gap);
  const x = Number.isFinite(point.x) ? point.x : gap;
  const y = Number.isFinite(point.y) ? point.y : gap;
  return {
    x: Math.round(Math.min(maxX, Math.max(gap, x))),
    y: Math.round(Math.min(maxY, Math.max(gap, y))),
  };
}

export function snapBubbleToEdge(
  point: BubblePoint,
  bounds: BubbleBounds,
  magnetic: BubbleMagneticAxis = 'x'
): BubblePoint {
  const clamped = clampBubblePoint(point, bounds);
  const gap = Math.max(0, bounds.gap ?? 16);
  const maxX = Math.max(gap, bounds.width - bounds.bubbleSize - gap);
  const maxY = Math.max(gap, bounds.height - bounds.bubbleSize - gap);

  if (magnetic === 'x') {
    const midX = (gap + maxX) / 2;
    return { x: clamped.x <= midX ? gap : maxX, y: clamped.y };
  }
  if (magnetic === 'y') {
    const midY = (gap + maxY) / 2;
    return { x: clamped.x, y: clamped.y <= midY ? gap : maxY };
  }
  return clamped;
}
