/**
 * Pure zero-DOM fixed-height VirtualList window calculator.
 * Works identically on Web scroll containers, React Native ScrollView, and mini-program scroll-view.
 */
export interface VirtualWindowInput {
  totalCount: number;
  itemHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
}

export interface VirtualWindowResult {
  startIndex: number;
  endIndex: number;
  offsetTop: number;
  totalHeight: number;
  visibleCount: number;
}

export function computeVirtualWindow(input: VirtualWindowInput): VirtualWindowResult {
  const totalCount = Math.max(0, Math.floor(input.totalCount));
  const itemHeight = Math.max(1, input.itemHeight);
  const viewportHeight = Math.max(0, input.viewportHeight);
  const scrollTop = Math.max(0, input.scrollTop);
  const overscan = Math.max(0, Math.floor(input.overscan ?? 3));

  const totalHeight = totalCount * itemHeight;
  if (totalCount === 0) {
    return { startIndex: 0, endIndex: 0, offsetTop: 0, totalHeight: 0, visibleCount: 0 };
  }

  const rawStart = Math.floor(scrollTop / itemHeight);
  const rawVisible = Math.ceil(viewportHeight / itemHeight);
  const startIndex = Math.max(0, Math.min(totalCount - 1, rawStart - overscan));
  const endIndex = Math.min(totalCount, rawStart + rawVisible + overscan);

  return {
    startIndex,
    endIndex,
    offsetTop: startIndex * itemHeight,
    totalHeight,
    visibleCount: Math.max(0, endIndex - startIndex),
  };
}
