/**
 * Pure zero-DOM Resizable SplitPane ratio math (HeroUI / shadcn Resizable inspired).
 */
export interface SplitRatioBounds {
  minRatio?: number;
  maxRatio?: number;
}

export function clampSplitRatio(ratio: number, bounds?: SplitRatioBounds): number {
  const min = Math.min(0.95, Math.max(0.05, bounds?.minRatio ?? 0.15));
  const max = Math.max(min, Math.min(0.95, bounds?.maxRatio ?? 0.85));
  if (!Number.isFinite(ratio)) return (min + max) / 2;
  return Math.round(Math.min(max, Math.max(min, ratio)) * 10000) / 10000;
}

export function stepSplitRatio(
  current: number,
  delta: number,
  bounds?: SplitRatioBounds
): number {
  return clampSplitRatio(current + delta, bounds);
}
