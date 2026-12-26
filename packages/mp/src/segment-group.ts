export type MpSegmentGroupOrientation = 'horizontal' | 'vertical';
export type MpSegmentGroupDirection = 'ltr' | 'rtl';
export type MpSegmentGroupKey =
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'ArrowUp'
  | 'ArrowDown'
  | 'Home'
  | 'End';

export interface MpSegmentGroupItem {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface MpSegmentGroupOptions {
  items: readonly MpSegmentGroupItem[];
  defaultValue?: string;
  orientation?: MpSegmentGroupOrientation;
  dir?: MpSegmentGroupDirection;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}

export interface MpSegmentGroupSnapshot {
  items: readonly MpSegmentGroupItem[];
  value: string | null;
  activeIndex: number;
  orientation: MpSegmentGroupOrientation;
  dir: MpSegmentGroupDirection;
  disabled: boolean;
}

export interface MpSegmentGroupModel {
  getSnapshot(): MpSegmentGroupSnapshot;
  subscribe(listener: (snapshot: MpSegmentGroupSnapshot) => void): () => void;
  select(value: string): boolean;
  handleKey(key: MpSegmentGroupKey): boolean;
  setItems(items: readonly MpSegmentGroupItem[]): boolean;
  setOrientation(next: MpSegmentGroupOrientation): boolean;
  setDir(next: MpSegmentGroupDirection): boolean;
  setDisabled(next: boolean): boolean;
}

function pickInitialValue(
  items: readonly MpSegmentGroupItem[],
  preferred?: string | null
): string | null {
  if (
    preferred !== undefined &&
    preferred !== null &&
    items.some((item) => item.value === preferred && !item.disabled)
  ) {
    return preferred;
  }
  return items.find((item) => !item.disabled)?.value ?? null;
}

/**
 * Pure zero-DOM ES2022 SegmentGroup (radiogroup) controller safe for uni-app
 * and WeChat Mini-Program runtimes. Mirrors horizontal/vertical orientation,
 * RTL-mirrored horizontal arrow keys, `Home`/`End`, and disabled skipping.
 */
export function createMpSegmentGroupModel(
  options: MpSegmentGroupOptions
): MpSegmentGroupModel {
  let items: readonly MpSegmentGroupItem[] = [...options.items];
  let value: string | null = pickInitialValue(items, options.defaultValue);
  let orientation: MpSegmentGroupOrientation =
    options.orientation === 'vertical' ? 'vertical' : 'horizontal';
  let dir: MpSegmentGroupDirection = options.dir === 'rtl' ? 'rtl' : 'ltr';
  let disabled = Boolean(options.disabled);
  const listeners = new Set<(snapshot: MpSegmentGroupSnapshot) => void>();

  const getSnapshot = (): MpSegmentGroupSnapshot => ({
    items,
    value,
    activeIndex: value !== null ? items.findIndex((item) => item.value === value) : -1,
    orientation,
    dir,
    disabled,
  });

  const emit = (valueChanged = false): void => {
    if (valueChanged && value !== null) {
      options.onValueChange?.(value);
    }
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const applyValue = (nextValue: string): boolean => {
    if (nextValue === value) return false;
    value = nextValue;
    emit(true);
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
    select(nextValue) {
      if (disabled) return false;
      const match = items.find((item) => item.value === nextValue && !item.disabled);
      if (!match) return false;
      return applyValue(match.value);
    },
    handleKey(key) {
      if (disabled) return false;
      const enabled = items.filter((item) => !item.disabled);
      if (enabled.length === 0) return false;

      if (key === 'Home') return applyValue(enabled[0]!.value);
      if (key === 'End') return applyValue(enabled[enabled.length - 1]!.value);

      const currentIdx = Math.max(0, enabled.findIndex((item) => item.value === value));
      const isRtl = dir === 'rtl';
      let delta = 0;

      if (orientation === 'horizontal') {
        if (key === 'ArrowRight') delta = isRtl ? -1 : 1;
        else if (key === 'ArrowLeft') delta = isRtl ? 1 : -1;
      } else if (key === 'ArrowDown') {
        delta = 1;
      } else if (key === 'ArrowUp') {
        delta = -1;
      }

      if (delta === 0) return false;
      const nextIdx = (currentIdx + delta + enabled.length) % enabled.length;
      return applyValue(enabled[nextIdx]!.value);
    },
    setItems(nextItems) {
      items = [...nextItems];
      const nextValue = pickInitialValue(items, value);
      const changed = nextValue !== value;
      value = nextValue;
      emit(changed);
      return true;
    },
    setOrientation(next) {
      const normalized: MpSegmentGroupOrientation = next === 'vertical' ? 'vertical' : 'horizontal';
      if (normalized === orientation) return false;
      orientation = normalized;
      emit(false);
      return true;
    },
    setDir(next) {
      const normalized: MpSegmentGroupDirection = next === 'rtl' ? 'rtl' : 'ltr';
      if (normalized === dir) return false;
      dir = normalized;
      emit(false);
      return true;
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      emit(false);
      return true;
    },
  };
}
