export type ViewportBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const DEFAULT_BREAKPOINTS: Readonly<Record<ViewportBreakpoint, number>> = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/**
 * Pure zero-DOM breakpoint classifier matching common responsive Web/RN thresholds.
 */
export function classifyBreakpoint(
  width: number,
  thresholds: Readonly<Record<ViewportBreakpoint, number>> = DEFAULT_BREAKPOINTS
): ViewportBreakpoint {
  const safe = Number.isFinite(width) ? Math.max(0, width) : 0;
  if (safe >= thresholds.xl) return 'xl';
  if (safe >= thresholds.lg) return 'lg';
  if (safe >= thresholds.md) return 'md';
  if (safe >= thresholds.sm) return 'sm';
  return 'xs';
}

export interface InfiniteLoadInput {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  thresholdPx?: number;
}

/**
 * Pure zero-DOM infinite-scroll trigger predicate usable on Web, uni-app `onReachBottom`,
 * and React Native `FlatList` wrappers.
 */
export function shouldTriggerInfiniteLoad(input: InfiniteLoadInput): boolean {
  const threshold = Number.isFinite(input.thresholdPx) ? Math.max(0, input.thresholdPx!) : 120;
  const scrollTop = Number.isFinite(input.scrollTop) ? Math.max(0, input.scrollTop) : 0;
  const clientHeight = Number.isFinite(input.clientHeight) ? Math.max(0, input.clientHeight) : 0;
  const scrollHeight = Number.isFinite(input.scrollHeight) ? Math.max(0, input.scrollHeight) : 0;
  if (clientHeight <= 0 || scrollHeight <= clientHeight) return false;
  return scrollTop + clientHeight >= scrollHeight - threshold;
}
