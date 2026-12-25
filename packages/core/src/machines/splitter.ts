/**
 * Pure zero-DOM Resizable SplitPane ratio math (HeroUI / shadcn Resizable inspired).
 */
export interface SplitRatioBounds {
  minRatio?: number;
  maxRatio?: number;
}

export function clampSplitRatio(ratio: number, bounds?: SplitRatioBounds): number {
  const rawMin = bounds?.minRatio;
  const rawMax = bounds?.maxRatio;
  const safeMin = rawMin !== undefined && Number.isFinite(rawMin) ? rawMin : 0.15;
  const safeMax = rawMax !== undefined && Number.isFinite(rawMax) ? rawMax : 0.85;
  const min = Math.min(0.95, Math.max(0.05, safeMin));
  const max = Math.max(min, Math.min(0.95, safeMax));
  if (!Number.isFinite(ratio)) return (min + max) / 2;
  return Math.round(Math.min(max, Math.max(min, ratio)) * 10000) / 10000;
}

export function stepSplitRatio(
  current: number,
  delta: number,
  bounds?: SplitRatioBounds
): number {
  const safeDelta = Number.isFinite(delta) ? delta : 0;
  return clampSplitRatio(current + safeDelta, bounds);
}
