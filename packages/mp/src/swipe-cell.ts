export type SwipeCellSide = 'closed' | 'left' | 'right';

export interface SwipeCellSnapshot {
  state: SwipeCellSide;
  leftWidth: number;
  rightWidth: number;
  offsetX: number;
  dragging: boolean;
  disabled: boolean;
}

export interface SwipeCellOptions {
  /** Reveal width in px for the left action drawer (`>= 0`). */
  leftWidth?: number;
  /** Reveal width in px for the right action drawer (`>= 0`). */
  rightWidth?: number;
  /** Initial discrete reveal state. Defaults to `'closed'`. */
  initialState?: SwipeCellSide;
  /** Fraction of drawer width required to snap open on slow drag release. Defaults to `0.4`. */
  threshold?: number;
  /** Velocity threshold (px/ms) to snap open/closed on flick release. Defaults to `0.35`. */
  velocityThreshold?: number;
  disabled?: boolean;
  onStateChange?: (state: SwipeCellSide) => void;
}

export interface SwipeCellModel {
  getSnapshot(): SwipeCellSnapshot;
  subscribe(listener: (snapshot: SwipeCellSnapshot) => void): () => void;
  open(side: 'left' | 'right'): boolean;
  close(): boolean;
  setDragging(dragging: boolean): void;
  setWidths(leftWidth: number, rightWidth: number): void;
  setDisabled(disabled: boolean): void;
  resolveDragRelease(deltaX: number, velocityX?: number): SwipeCellSide;
}

function sanitizeWidth(width: number | undefined): number {
  if (width === undefined || !Number.isFinite(width) || width <= 0) return 0;
  return width;
}

/**
 * Pure zero-DOM discrete swipe-cell reveal state helper (`closed` / `left` / `right`)
 * inspired by Vant 4 `van-swipe-cell`, NutUI 4 `nut-swipe`, and TDesign Mobile `t-swipe-cell`.
 * Continuous gesture tracking remains on the native/UI thread; release events resolve cleanly here.
 */
export function createSwipeCellModel(options: SwipeCellOptions = {}): SwipeCellModel {
  const listeners = new Set<(snapshot: SwipeCellSnapshot) => void>();
  const threshold =
    options.threshold !== undefined && Number.isFinite(options.threshold)
      ? Math.max(0.05, Math.min(0.95, options.threshold))
      : 0.4;
  const velocityThreshold =
    options.velocityThreshold !== undefined && Number.isFinite(options.velocityThreshold)
      ? Math.max(0.05, options.velocityThreshold)
      : 0.35;

  let leftWidth = sanitizeWidth(options.leftWidth);
  let rightWidth = sanitizeWidth(options.rightWidth);
  let disabled = Boolean(options.disabled);
  let dragging = false;

  const canOpenSide = (side: 'left' | 'right'): boolean =>
    side === 'left' ? leftWidth > 0 : rightWidth > 0;

  let state: SwipeCellSide = 'closed';
  if (options.initialState === 'left' && canOpenSide('left')) {
    state = 'left';
  } else if (options.initialState === 'right' && canOpenSide('right')) {
    state = 'right';
  }

  const computeOffsetX = (s: SwipeCellSide): number => {
    if (s === 'left') return leftWidth;
    if (s === 'right') return -rightWidth;
    return 0;
  };

  const getSnapshot = (): SwipeCellSnapshot => ({
    state,
    leftWidth,
    rightWidth,
    offsetX: computeOffsetX(state),
    dragging,
    disabled,
  });

  const notify = () => {
    const snapshot = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const commitState = (next: SwipeCellSide): boolean => {
    if (next !== 'closed' && !canOpenSide(next)) return false;
    if (next === state) return false;
    state = next;
    notify();
    options.onStateChange?.(next);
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
    open(side) {
      if (disabled || !canOpenSide(side)) return false;
      dragging = false;
      return commitState(side);
    },
    close() {
      dragging = false;
      return commitState('closed');
    },
    setDragging(nextDragging) {
      if (disabled && nextDragging) return;
      if (dragging === nextDragging) return;
      dragging = nextDragging;
      notify();
    },
    setWidths(nextLeft, nextRight) {
      const cleanLeft = sanitizeWidth(nextLeft);
      const cleanRight = sanitizeWidth(nextRight);
      const changed = cleanLeft !== leftWidth || cleanRight !== rightWidth;
      leftWidth = cleanLeft;
      rightWidth = cleanRight;
      if (state === 'left' && leftWidth === 0) {
        state = 'closed';
        notify();
        options.onStateChange?.('closed');
        return;
      }
      if (state === 'right' && rightWidth === 0) {
        state = 'closed';
        notify();
        options.onStateChange?.('closed');
        return;
      }
      if (changed) notify();
    },
    setDisabled(nextDisabled) {
      const clean = Boolean(nextDisabled);
      if (disabled === clean) return;
      disabled = clean;
      if (disabled) {
        dragging = false;
      }
      notify();
    },
    resolveDragRelease(deltaX, velocityX = 0) {
      if (disabled) {
        dragging = false;
        notify();
        return state;
      }

      const safeDelta = Number.isFinite(deltaX) ? deltaX : 0;
      const safeVel = Number.isFinite(velocityX) ? velocityX : 0;
      const baseOffset = computeOffsetX(state);
      const projected = baseOffset + safeDelta;

      let resolved: SwipeCellSide = 'closed';

      if (safeVel >= velocityThreshold) {
        resolved = state === 'right' ? 'closed' : canOpenSide('left') ? 'left' : 'closed';
      } else if (safeVel <= -velocityThreshold) {
        resolved = state === 'left' ? 'closed' : canOpenSide('right') ? 'right' : 'closed';
      } else if (projected > 0 && canOpenSide('left')) {
        resolved = projected >= leftWidth * threshold ? 'left' : 'closed';
      } else if (projected < 0 && canOpenSide('right')) {
        resolved = Math.abs(projected) >= rightWidth * threshold ? 'right' : 'closed';
      }

      dragging = false;
      if (resolved !== state) {
        state = resolved;
        notify();
        options.onStateChange?.(resolved);
      } else {
        notify();
      }
      return state;
    },
  };
}
