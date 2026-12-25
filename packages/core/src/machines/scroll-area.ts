export interface ScrollThumbInput {
  viewportSize: number;
  contentSize: number;
  scrollOffset: number;
  minThumbSize?: number;
}

export interface ScrollThumbMetrics {
  scrollable: boolean;
  /** Visible viewport / content ratio clamped to (0, 1]. */
  ratio: number;
  /** Computed thumb length in px, 0 when not scrollable. */
  thumbSize: number;
  /** Computed thumb translation offset in px along the scroll axis. */
  thumbOffset: number;
  /** Normalized scroll progress in [0, 1]. */
  progress: number;
}

/**
 * Pure zero-DOM scrollbar thumb geometry helper for native-overflow ScrollArea wrappers.
 * Preserves browser/platform scrolling & keyboard navigation while computing crisp thumb metrics.
 */
export function computeScrollThumb(input: ScrollThumbInput): ScrollThumbMetrics {
  const viewportSize = Number.isFinite(input.viewportSize) ? Math.max(0, input.viewportSize) : 0;
  const contentSize = Number.isFinite(input.contentSize) ? Math.max(0, input.contentSize) : 0;
  const minThumbSize = Number.isFinite(input.minThumbSize) ? Math.max(12, input.minThumbSize!) : 24;

  if (viewportSize <= 0 || contentSize <= viewportSize) {
    return {
      scrollable: false,
      ratio: 1,
      thumbSize: 0,
      thumbOffset: 0,
      progress: 0,
    };
  }

  const maxScroll = contentSize - viewportSize;
  const clampedOffset = Number.isFinite(input.scrollOffset)
    ? Math.min(Math.max(0, input.scrollOffset), maxScroll)
    : 0;
  const progress = clampedOffset / maxScroll;
  const ratio = viewportSize / contentSize;
  const rawThumb = viewportSize * ratio;
  const thumbSize = Math.min(viewportSize, Math.max(minThumbSize, rawThumb));
  const maxThumbOffset = Math.max(0, viewportSize - thumbSize);

  return {
    scrollable: true,
    ratio,
    thumbSize,
    thumbOffset: progress * maxThumbOffset,
    progress,
  };
}
