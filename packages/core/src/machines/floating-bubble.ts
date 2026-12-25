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
  const gap = Math.max(0, bounds.gap ?? 16);
  const maxX = Math.max(gap, bounds.width - bounds.bubbleSize - gap);
  const maxY = Math.max(gap, bounds.height - bounds.bubbleSize - gap);
  return {
    x: Math.round(Math.min(maxX, Math.max(gap, point.x))),
    y: Math.round(Math.min(maxY, Math.max(gap, point.y))),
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
