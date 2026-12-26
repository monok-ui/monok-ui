export type MpButtonGroupOrientation = 'horizontal' | 'vertical';

export interface MpButtonGroupOptions {
  orientation?: MpButtonGroupOrientation;
  attached?: boolean;
  disabled?: boolean;
  itemCount?: number;
  minTargetPx?: number;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
}

export interface MpButtonGroupPatch {
  orientation?: MpButtonGroupOrientation;
  attached?: boolean;
  disabled?: boolean;
  itemCount?: number;
  minTargetPx?: number;
}

export interface MpButtonGroupSnapshot {
  orientation: MpButtonGroupOrientation;
  attached: boolean;
  disabled: boolean;
  itemCount: number;
  activeIndex: number;
  minTargetPx: number;
  role: 'group';
}

export interface MpButtonGroupModel {
  getSnapshot(): MpButtonGroupSnapshot;
  subscribe(listener: (snapshot: MpButtonGroupSnapshot) => void): () => void;
  focusItem(index: number): number;
  moveNext(): number;
  movePrev(): number;
  moveFirst(): number;
  moveLast(): number;
  handleKey(key: string, dir?: 'ltr' | 'rtl'): number;
  setConfig(partial: MpButtonGroupPatch): boolean;
  reset(): boolean;
}

function normalizeCount(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 0;
  return Math.floor(raw);
}

function clampIndex(index: number, count: number): number {
  if (count <= 0 || !Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor(index)));
}

function normalizeMinTargetPx(raw: number | undefined): number {
  const safe = typeof raw === 'number' && Number.isFinite(raw) ? raw : 32;
  return Math.max(24, Math.floor(safe));
}

/**
 * Pure zero-DOM ES2022 ButtonGroup roving-focus controller matching
 * `packages/core/src/machines/button-group.ts` for uni-app & WeChat Mini-Programs.
 * Enforces WCAG 2.2 SC 2.5.8 target-size floor (>= 24px), orientation, attached mode,
 * disabled propagation, and roving index wrap-around math.
 */
export function createMpButtonGroupModel(options: MpButtonGroupOptions = {}): MpButtonGroupModel {
  let orientation: MpButtonGroupOrientation =
    options.orientation === 'vertical' ? 'vertical' : 'horizontal';
  let attached = options.attached !== false;
  let disabled = Boolean(options.disabled);
  let itemCount = normalizeCount(options.itemCount);
  let minTargetPx = normalizeMinTargetPx(options.minTargetPx);
  const controlledActiveIndex = options.activeIndex;
  let internalActiveIndex = clampIndex(
    controlledActiveIndex ?? options.defaultActiveIndex ?? 0,
    itemCount
  );
  const listeners = new Set<(snapshot: MpButtonGroupSnapshot) => void>();

  const getCurrentIndex = (): number =>
    clampIndex(controlledActiveIndex ?? internalActiveIndex, itemCount);

  const getSnapshot = (): MpButtonGroupSnapshot => ({
    orientation,
    attached,
    disabled,
    itemCount,
    activeIndex: getCurrentIndex(),
    minTargetPx,
    role: 'group',
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const commitIndex = (nextRaw: number): number => {
    const current = getCurrentIndex();
    if (disabled || itemCount === 0) return current;
    const next = clampIndex(nextRaw, itemCount);
    if (next === current) return current;
    if (controlledActiveIndex === undefined) {
      internalActiveIndex = next;
      emit();
    }
    options.onActiveIndexChange?.(next);
    return next;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    focusItem(index) {
      return commitIndex(index);
    },
    moveNext() {
      if (disabled || itemCount === 0) return getCurrentIndex();
      return commitIndex((getCurrentIndex() + 1) % itemCount);
    },
    movePrev() {
      if (disabled || itemCount === 0) return getCurrentIndex();
      return commitIndex((getCurrentIndex() - 1 + itemCount) % itemCount);
    },
    moveFirst() {
      return commitIndex(0);
    },
    moveLast() {
      if (itemCount === 0) return 0;
      return commitIndex(itemCount - 1);
    },
    handleKey(key, dir = 'ltr') {
      if (disabled || itemCount === 0) return getCurrentIndex();
      if (key === 'Home') return commitIndex(0);
      if (key === 'End') return commitIndex(itemCount - 1);
      if (orientation === 'vertical') {
        if (key === 'ArrowDown') return commitIndex((getCurrentIndex() + 1) % itemCount);
        if (key === 'ArrowUp') return commitIndex((getCurrentIndex() - 1 + itemCount) % itemCount);
        return getCurrentIndex();
      }
      const isRtl = dir === 'rtl';
      if (key === 'ArrowRight') {
        return isRtl
          ? commitIndex((getCurrentIndex() - 1 + itemCount) % itemCount)
          : commitIndex((getCurrentIndex() + 1) % itemCount);
      }
      if (key === 'ArrowLeft') {
        return isRtl
          ? commitIndex((getCurrentIndex() + 1) % itemCount)
          : commitIndex((getCurrentIndex() - 1 + itemCount) % itemCount);
      }
      return getCurrentIndex();
    },
    setConfig(partial) {
      const nextOrientation: MpButtonGroupOrientation =
        partial.orientation !== undefined
          ? partial.orientation === 'vertical'
            ? 'vertical'
            : 'horizontal'
          : orientation;
      const nextAttached = partial.attached !== undefined ? Boolean(partial.attached) : attached;
      const nextDisabled = partial.disabled !== undefined ? Boolean(partial.disabled) : disabled;
      const nextCount = partial.itemCount !== undefined ? normalizeCount(partial.itemCount) : itemCount;
      const nextMinTarget =
        partial.minTargetPx !== undefined ? normalizeMinTargetPx(partial.minTargetPx) : minTargetPx;

      if (
        nextOrientation === orientation &&
        nextAttached === attached &&
        nextDisabled === disabled &&
        nextCount === itemCount &&
        nextMinTarget === minTargetPx
      ) {
        return false;
      }

      orientation = nextOrientation;
      attached = nextAttached;
      disabled = nextDisabled;
      itemCount = nextCount;
      minTargetPx = nextMinTarget;
      internalActiveIndex = clampIndex(internalActiveIndex, itemCount);
      emit();
      return true;
    },
    reset() {
      if (controlledActiveIndex !== undefined) return false;
      const next = clampIndex(options.defaultActiveIndex ?? 0, itemCount);
      if (internalActiveIndex === next) return false;
      internalActiveIndex = next;
      emit();
      return true;
    },
  };
}
