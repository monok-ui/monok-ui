import { createStoreMachine, type Machine } from '../kernel.js';
import { formatHexColor, parseHexColor, pickReadableTextColor } from './color.js';
import type { TextDirection } from './i18n.js';

export interface ColorSwatchItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface NormalizedColorSwatch {
  value: string;
  label: string;
  textColor: '#111318' | '#FFFFFF';
  disabled: boolean;
  selected: boolean;
  focused: boolean;
}

export interface ColorSwatchPickerProps {
  swatches: readonly ColorSwatchItem[];
  defaultValue?: string | null;
  columns?: number;
  direction?: TextDirection;
  disabled?: boolean;
  onValueChange?: (hex: string, item: ColorSwatchItem) => void;
}

export interface ColorSwatchPickerSnapshot {
  selectedValue: string | null;
  focusedIndex: number;
  columns: number;
  items: NormalizedColorSwatch[];
  disabled: boolean;
}

export type ColorSwatchPickerEvent =
  | { type: 'SELECT'; value: string }
  | { type: 'SELECT_INDEX'; index: number }
  | { type: 'FOCUS_INDEX'; index: number }
  | { type: 'KEY'; key: string };

export type ColorSwatchPickerMachine = Machine<
  ColorSwatchPickerSnapshot,
  ColorSwatchPickerEvent,
  ColorSwatchPickerProps
>;

interface SwatchInternalState {
  selectedValue: string | null;
  focusedIndex: number;
  cachedKey: string;
  cachedItems: NormalizedColorSwatch[];
}

function normalizeHex(raw: string): string {
  const parsed = parseHexColor(raw);
  return parsed ? formatHexColor(parsed) : raw.trim().toUpperCase();
}

function safeColumns(raw?: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return 4;
  return Math.max(1, Math.floor(raw));
}

function buildNormalizedItems(
  swatches: readonly ColorSwatchItem[],
  selectedValue: string | null,
  focusedIndex: number,
  globalDisabled: boolean
): NormalizedColorSwatch[] {
  return swatches.map((item, idx) => {
    const norm = normalizeHex(item.value);
    return {
      value: norm,
      label: item.label.trim() || norm,
      textColor: pickReadableTextColor(norm),
      disabled: globalDisabled || Boolean(item.disabled),
      selected: selectedValue !== null && norm === selectedValue,
      focused: idx === focusedIndex,
    };
  });
}

/**
 * Pure zero-DOM React Aria / Mantine `ColorSwatchPicker` roving-grid contract.
 * Guarantees accessible text labels, WCAG-readable checkmark colors, RTL horizontal mirroring,
 * and memoized item projection for React 19 `useSyncExternalStore` stability.
 */
export function createColorSwatchPickerMachine(
  initialProps: ColorSwatchPickerProps
): ColorSwatchPickerMachine {
  const initialSelected = initialProps.defaultValue ? normalizeHex(initialProps.defaultValue) : null;
  const firstEnabled = Math.max(
    0,
    initialProps.swatches.findIndex((s) => !s.disabled)
  );

  const project = (
    state: SwatchInternalState,
    props: ColorSwatchPickerProps
  ): ColorSwatchPickerSnapshot => {
    const disabled = Boolean(props.disabled);
    const cols = safeColumns(props.columns);
    const count = props.swatches.length;
    const focusedIndex = count === 0 ? -1 : Math.max(0, Math.min(count - 1, state.focusedIndex));
    const swatchSig = props.swatches
      .map((s) => `${normalizeHex(s.value)}:${s.label}:${s.disabled ? 1 : 0}`)
      .join('|');
    const key = `${disabled ? 1 : 0}\u0001${state.selectedValue ?? ''}\u0001${focusedIndex}\u0001${swatchSig}`;
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedItems = buildNormalizedItems(
        props.swatches,
        state.selectedValue,
        focusedIndex,
        disabled
      );
    }
    return {
      selectedValue: state.selectedValue,
      focusedIndex,
      columns: cols,
      items: state.cachedItems,
      disabled,
    };
  };

  return createStoreMachine<
    SwatchInternalState,
    ColorSwatchPickerEvent,
    ColorSwatchPickerProps,
    ColorSwatchPickerSnapshot
  >({
    initialProps,
    initialState: {
      selectedValue: initialSelected,
      focusedIndex: initialProps.swatches.length > 0 ? firstEnabled : -1,
      cachedKey: '',
      cachedItems: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled || props.swatches.length === 0) return state;
      const count = props.swatches.length;
      const cols = safeColumns(props.columns);
      const dir: TextDirection = props.direction ?? 'ltr';
      const currentIdx = Math.max(0, Math.min(count - 1, state.focusedIndex));

      const findNextEnabled = (start: number, step: number): number => {
        let idx = start;
        for (let i = 0; i < count; i += 1) {
          idx += step;
          if (idx < 0 || idx >= count) return currentIdx;
          if (!props.swatches[idx]?.disabled) return idx;
        }
        return currentIdx;
      };

      const selectAt = (idx: number) => {
        if (idx < 0 || idx >= count) return state;
        const item = props.swatches[idx]!;
        if (item.disabled) return state;
        const norm = normalizeHex(item.value);
        effects.defer(() => props.onValueChange?.(norm, item));
        return { ...state, selectedValue: norm, focusedIndex: idx, cachedKey: '' };
      };

      if (event.type === 'SELECT') {
        const normTarget = normalizeHex(event.value);
        const idx = props.swatches.findIndex((s) => normalizeHex(s.value) === normTarget);
        return selectAt(idx);
      }

      if (event.type === 'SELECT_INDEX') {
        return selectAt(event.index);
      }

      if (event.type === 'FOCUS_INDEX') {
        if (event.index < 0 || event.index >= count || props.swatches[event.index]?.disabled) {
          return state;
        }
        return { ...state, focusedIndex: event.index, cachedKey: '' };
      }

      if (event.type === 'KEY') {
        if (event.key === 'ArrowRight') {
          return {
            ...state,
            focusedIndex: findNextEnabled(currentIdx, dir === 'rtl' ? -1 : 1),
            cachedKey: '',
          };
        }
        if (event.key === 'ArrowLeft') {
          return {
            ...state,
            focusedIndex: findNextEnabled(currentIdx, dir === 'rtl' ? 1 : -1),
            cachedKey: '',
          };
        }
        if (event.key === 'ArrowDown') {
          const target = Math.min(count - 1, currentIdx + cols);
          const nextIdx = props.swatches[target]?.disabled ? findNextEnabled(currentIdx, 1) : target;
          return { ...state, focusedIndex: nextIdx, cachedKey: '' };
        }
        if (event.key === 'ArrowUp') {
          const target = Math.max(0, currentIdx - cols);
          const nextIdx = props.swatches[target]?.disabled ? findNextEnabled(currentIdx, -1) : target;
          return { ...state, focusedIndex: nextIdx, cachedKey: '' };
        }
        if (event.key === 'Home') {
          const first = props.swatches.findIndex((s) => !s.disabled);
          return first >= 0 ? { ...state, focusedIndex: first, cachedKey: '' } : state;
        }
        if (event.key === 'End') {
          for (let i = count - 1; i >= 0; i -= 1) {
            if (!props.swatches[i]?.disabled) {
              return { ...state, focusedIndex: i, cachedKey: '' };
            }
          }
          return state;
        }
        if (event.key === 'Enter' || event.key === ' ') {
          return selectAt(currentIdx);
        }
      }

      return state;
    },
  });
}
