import { createStoreMachine, type Machine } from '../kernel.js';

export type SelectionMode = 'single' | 'multiple';

export interface SelectionProps {
  /** Ordered list of selectable item keys (used for Shift-click range selection). */
  keys: string[];
  disabledKeys?: string[];
  mode?: SelectionMode;
  defaultSelectedKeys?: string[];
  onSelectionChange?: (selectedKeys: string[]) => void;
}

interface SelectionInternalState {
  selected: string[];
  anchorKey: string | null;
  cachedKey: string;
  cachedSelected: string[];
}

export interface SelectionSnapshot {
  selectedKeys: string[];
  selectedCount: number;
  selectableCount: number;
  allSelected: boolean;
  someSelected: boolean;
  indeterminate: boolean;
  anchorKey: string | null;
}

export type SelectionEvent =
  | { type: 'SELECT'; key: string; extendRange?: boolean; toggle?: boolean }
  | { type: 'TOGGLE_ALL' }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR' };

export type SelectionMachine = Machine<SelectionSnapshot, SelectionEvent, SelectionProps>;

/**
 * Pure zero-DOM single/multi/Shift-range selection contract for DataTable, List,
 * TreeView, and Transfer adapters. Memoizes `selectedKeys` to prevent React 19
 * `Object.is` snapshot loops.
 */
export function createSelectionMachine(initialProps: SelectionProps): SelectionMachine {
  const modeOf = (props: SelectionProps): SelectionMode => props.mode ?? 'multiple';
  const disabledSetOf = (props: SelectionProps): Set<string> => new Set(props.disabledKeys ?? []);
  const selectableKeysOf = (props: SelectionProps): string[] => {
    const disabled = disabledSetOf(props);
    return props.keys.filter((k) => !disabled.has(k));
  };

  const project = (state: SelectionInternalState, props: SelectionProps): SelectionSnapshot => {
    const disabled = disabledSetOf(props);
    const validKeySet = new Set(props.keys.filter((k) => !disabled.has(k)));
    const keySig = JSON.stringify({ sel: state.selected, valid: [...validKeySet] });
    if (state.cachedKey !== keySig) {
      state.cachedKey = keySig;
      state.cachedSelected = state.selected.filter((k) => validKeySet.has(k));
    }
    const selectedCount = state.cachedSelected.length;
    const selectableCount = validKeySet.size;
    const allSelected = selectableCount > 0 && selectedCount === selectableCount;
    const someSelected = selectedCount > 0;
    return {
      selectedKeys: state.cachedSelected,
      selectedCount,
      selectableCount,
      allSelected,
      someSelected,
      indeterminate: someSelected && !allSelected,
      anchorKey: state.anchorKey,
    };
  };

  return createStoreMachine<
    SelectionInternalState,
    SelectionEvent,
    SelectionProps,
    SelectionSnapshot
  >({
    initialProps,
    initialState: {
      selected: initialProps.defaultSelectedKeys ? [...new Set(initialProps.defaultSelectedKeys)] : [],
      anchorKey: null,
      cachedKey: '',
      cachedSelected: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const disabled = disabledSetOf(props);
      const selectable = selectableKeysOf(props);
      const mode = modeOf(props);

      if (event.type === 'CLEAR') {
        if (state.selected.length === 0) return state;
        effects.defer(() => props.onSelectionChange?.([]));
        return { ...state, selected: [], anchorKey: null, cachedKey: '' };
      }

      if (event.type === 'SELECT_ALL') {
        if (mode === 'single') return state;
        effects.defer(() => props.onSelectionChange?.(selectable));
        return { ...state, selected: selectable, cachedKey: '' };
      }

      if (event.type === 'TOGGLE_ALL') {
        if (mode === 'single') return state;
        const selectedValid = state.selected.filter((k) => !disabled.has(k) && props.keys.includes(k));
        const next = selectedValid.length === selectable.length && selectable.length > 0 ? [] : selectable;
        effects.defer(() => props.onSelectionChange?.(next));
        return { ...state, selected: next, cachedKey: '' };
      }

      if (event.type === 'SELECT') {
        if (!props.keys.includes(event.key) || disabled.has(event.key)) return state;

        if (mode === 'single') {
          const isSelected = state.selected.includes(event.key);
          const next = event.toggle && isSelected ? [] : [event.key];
          effects.defer(() => props.onSelectionChange?.(next));
          return { ...state, selected: next, anchorKey: event.key, cachedKey: '' };
        }

        if (event.extendRange && state.anchorKey) {
          const a = props.keys.indexOf(state.anchorKey);
          const b = props.keys.indexOf(event.key);
          if (a !== -1 && b !== -1) {
            const [lo, hi] = a <= b ? [a, b] : [b, a];
            const rangeKeys = props.keys.slice(lo, hi + 1).filter((k) => !disabled.has(k));
            const merged = [...new Set([...state.selected, ...rangeKeys])];
            effects.defer(() => props.onSelectionChange?.(merged));
            return { ...state, selected: merged, cachedKey: '' };
          }
        }

        if (event.toggle) {
          const next = state.selected.includes(event.key)
            ? state.selected.filter((k) => k !== event.key)
            : [...state.selected, event.key];
          effects.defer(() => props.onSelectionChange?.(next));
          return { ...state, selected: next, anchorKey: event.key, cachedKey: '' };
        }

        effects.defer(() => props.onSelectionChange?.([event.key]));
        return { ...state, selected: [event.key], anchorKey: event.key, cachedKey: '' };
      }

      return state;
    },
  });
}
