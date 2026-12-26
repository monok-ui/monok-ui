import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 BatchSelect manager supporting Shift-range, toggle, select-all, and clear
 * with disabled-item skipping and memoized `selectedIds` arrays (React 19 `useSyncExternalStore` safe).
 */

export interface BatchSelectItem {
  readonly id: string;
  readonly disabled?: boolean;
}

export interface BatchSelectProps {
  items: readonly BatchSelectItem[];
  initialSelectedIds?: readonly string[];
  onChange?: (selectedIds: readonly string[]) => void;
}

export interface BatchSelectSnapshot {
  selectedIds: readonly string[];
  selectedCount: number;
  allSelected: boolean;
  indeterminate: boolean;
  anchorId: string | null;
}

export type BatchSelectEvent =
  | { type: 'TOGGLE'; id: string }
  | { type: 'SELECT_RANGE'; toId: string }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR' }
  | { type: 'SET_ITEMS'; items: readonly BatchSelectItem[] };

export type BatchSelectMachine = Machine<
  BatchSelectSnapshot,
  BatchSelectEvent,
  BatchSelectProps
>;

interface BatchSelectInternalState {
  items: readonly BatchSelectItem[];
  selected: ReadonlySet<string>;
  anchorId: string | null;
}

export function createBatchSelectMachine(initialProps: BatchSelectProps): BatchSelectMachine {
  const enabledIdSet = (items: readonly BatchSelectItem[]) =>
    new Set(items.filter((i) => !i.disabled).map((i) => i.id));

  const startEnabled = enabledIdSet(initialProps.items);
  const startSelected = new Set(
    (initialProps.initialSelectedIds ?? []).filter((id) => startEnabled.has(id))
  );

  // Memoize projected array across identical selection keys to keep shallowValueEqual stable.
  let cachedKey = '';
  let cachedArray: readonly string[] = [];

  const getMemoizedSelectedIds = (selected: ReadonlySet<string>): readonly string[] => {
    const key = Array.from(selected).join('\0');
    if (key === cachedKey) return cachedArray;
    cachedKey = key;
    cachedArray = Array.from(selected);
    return cachedArray;
  };

  return createStoreMachine<
    BatchSelectInternalState,
    BatchSelectEvent,
    BatchSelectProps,
    BatchSelectSnapshot
  >({
    initialProps,
    initialState: {
      items: initialProps.items,
      selected: startSelected,
      anchorId: null,
    },
    projectSnapshot(state) {
      const selectableCount = state.items.filter((i) => !i.disabled).length;
      const ids = getMemoizedSelectedIds(state.selected);
      const count = ids.length;
      return {
        selectedIds: ids,
        selectedCount: count,
        allSelected: selectableCount > 0 && count === selectableCount,
        indeterminate: count > 0 && count < selectableCount,
        anchorId: state.anchorId,
      };
    },
    reduce(state, event, props, effects) {
      const notify = (next: ReadonlySet<string>) => {
        effects.defer(() => props.onChange?.(Array.from(next)));
      };

      switch (event.type) {
        case 'TOGGLE': {
          const item = state.items.find((i) => i.id === event.id);
          if (!item || item.disabled) return state;
          const next = new Set(state.selected);
          if (next.has(event.id)) next.delete(event.id);
          else next.add(event.id);
          notify(next);
          return { ...state, selected: next, anchorId: event.id };
        }
        case 'SELECT_RANGE': {
          const toIdx = state.items.findIndex((i) => i.id === event.toId);
          if (toIdx === -1 || state.items[toIdx]?.disabled) return state;
          const anchorIdx = state.anchorId
            ? state.items.findIndex((i) => i.id === state.anchorId)
            : -1;
          const fromIdx = anchorIdx === -1 ? toIdx : anchorIdx;
          const [start, end] = fromIdx <= toIdx ? [fromIdx, toIdx] : [toIdx, fromIdx];
          const next = new Set(state.selected);
          for (let i = start; i <= end; i += 1) {
            const entry = state.items[i];
            if (entry && !entry.disabled) next.add(entry.id);
          }
          notify(next);
          return { ...state, selected: next, anchorId: state.anchorId ?? event.toId };
        }
        case 'SELECT_ALL': {
          const next = enabledIdSet(state.items);
          if (next.size === state.selected.size) return state;
          notify(next);
          return { ...state, selected: next };
        }
        case 'CLEAR': {
          if (state.selected.size === 0 && state.anchorId === null) return state;
          const next = new Set<string>();
          notify(next);
          return { ...state, selected: next, anchorId: null };
        }
        case 'SET_ITEMS': {
          const allowed = enabledIdSet(event.items);
          const next = new Set<string>();
          for (const id of state.selected) {
            if (allowed.has(id)) next.add(id);
          }
          const changed = next.size !== state.selected.size;
          if (changed) notify(next);
          return {
            items: event.items,
            selected: next,
            anchorId: state.anchorId && allowed.has(state.anchorId) ? state.anchorId : null,
          };
        }
      }
    },
  });
}
