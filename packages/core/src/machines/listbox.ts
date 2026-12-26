import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 standalone Listbox FSM inspired by `@zag-js/listbox` and React Aria ListBox.
 * Supports single/multiple selection, disabled skipping, Shift+Arrow range, Ctrl/Cmd+A,
 * and wrap-around typeahead prefix jumps with stable snapshot references.
 */

export interface ListboxOption {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export type ListboxSelectionMode = 'single' | 'multiple';

export interface ListboxProps {
  items: readonly ListboxOption[];
  selectionMode?: ListboxSelectionMode;
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (selectedIds: readonly string[]) => void;
}

export interface ListboxSnapshot {
  items: readonly ListboxOption[];
  selectionMode: ListboxSelectionMode;
  activeId: string | null;
  selectedIds: readonly string[];
  anchorId: string | null;
}

export type ListboxEvent =
  | { type: 'FOCUS'; id: string }
  | { type: 'MOVE'; direction: 'next' | 'prev' | 'first' | 'last'; shiftKey?: boolean }
  | { type: 'TOGGLE'; id?: string }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'TYPEAHEAD'; query: string };

export type ListboxMachine = Machine<ListboxSnapshot, ListboxEvent, ListboxProps>;

interface ListboxInternalState {
  activeId: string | null;
  selectedIds: readonly string[];
  anchorId: string | null;
}

function firstEnabledId(items: readonly ListboxOption[]): string | null {
  return items.find((item) => !item.disabled)?.id ?? null;
}

function sanitizeSelection(
  items: readonly ListboxOption[],
  ids: readonly string[],
  mode: ListboxSelectionMode
): readonly string[] {
  const valid = new Set(items.filter((i) => !i.disabled).map((i) => i.id));
  const out: string[] = [];
  for (const id of ids) {
    if (valid.has(id) && !out.includes(id)) out.push(id);
    if (mode === 'single' && out.length === 1) break;
  }
  return out;
}

export function createListboxMachine(initialProps: ListboxProps): ListboxMachine {
  const mode = initialProps.selectionMode ?? 'single';
  const initialSelected = sanitizeSelection(
    initialProps.items,
    initialProps.defaultSelectedIds ?? [],
    mode
  );
  const initialActive = initialSelected[0] ?? firstEnabledId(initialProps.items);

  return createStoreMachine<
    ListboxInternalState,
    ListboxEvent,
    ListboxProps,
    ListboxSnapshot
  >({
    initialProps,
    initialState: {
      activeId: initialActive,
      selectedIds: initialSelected,
      anchorId: initialActive,
    },
    projectSnapshot(state, props) {
      return {
        items: props.items,
        selectionMode: props.selectionMode ?? 'single',
        activeId: state.activeId,
        selectedIds: state.selectedIds,
        anchorId: state.anchorId,
      };
    },
    reduce(state, event, props, effects) {
      const items = props.items;
      const selMode = props.selectionMode ?? 'single';
      const enabled = items.filter((item) => !item.disabled);
      if (enabled.length === 0) return state;

      const emitSelection = (next: readonly string[]) => {
        effects.defer(() => props.onSelectionChange?.(next));
      };

      switch (event.type) {
        case 'FOCUS': {
          const target = items.find((i) => i.id === event.id && !i.disabled);
          if (!target) return state;
          return { ...state, activeId: target.id, anchorId: target.id };
        }
        case 'MOVE': {
          const currentIdx = enabled.findIndex((i) => i.id === state.activeId);
          let targetIdx = currentIdx < 0 ? 0 : currentIdx;
          if (event.direction === 'first') targetIdx = 0;
          else if (event.direction === 'last') targetIdx = enabled.length - 1;
          else if (event.direction === 'next') targetIdx = Math.min(enabled.length - 1, currentIdx + 1);
          else targetIdx = currentIdx < 0 ? enabled.length - 1 : Math.max(0, currentIdx - 1);

          const nextItem = enabled[targetIdx];
          if (!nextItem) return state;

          if (event.shiftKey && selMode === 'multiple') {
            const anchorIdx = enabled.findIndex((i) => i.id === (state.anchorId ?? nextItem.id));
            const start = Math.min(anchorIdx < 0 ? targetIdx : anchorIdx, targetIdx);
            const end = Math.max(anchorIdx < 0 ? targetIdx : anchorIdx, targetIdx);
            const range = enabled.slice(start, end + 1).map((i) => i.id);
            emitSelection(range);
            return { ...state, activeId: nextItem.id, selectedIds: range };
          }
          return { ...state, activeId: nextItem.id, anchorId: nextItem.id };
        }
        case 'TOGGLE': {
          const targetId = event.id ?? state.activeId;
          if (!targetId) return state;
          const target = enabled.find((i) => i.id === targetId);
          if (!target) return state;

          let nextSelected: readonly string[];
          if (selMode === 'single') {
            nextSelected = state.selectedIds[0] === target.id ? state.selectedIds : [target.id];
          } else if (state.selectedIds.includes(target.id)) {
            nextSelected = state.selectedIds.filter((id) => id !== target.id);
          } else {
            nextSelected = [...state.selectedIds, target.id];
          }
          if (nextSelected !== state.selectedIds) emitSelection(nextSelected);
          return { activeId: target.id, anchorId: target.id, selectedIds: nextSelected };
        }
        case 'SELECT_ALL': {
          if (selMode !== 'multiple') return state;
          const allIds = enabled.map((i) => i.id);
          emitSelection(allIds);
          return { ...state, selectedIds: allIds };
        }
        case 'CLEAR_SELECTION':
          if (state.selectedIds.length === 0) return state;
          emitSelection([]);
          return { ...state, selectedIds: [] };
        case 'TYPEAHEAD': {
          const q = event.query.trim().toLowerCase();
          if (!q) return state;
          const startIdx = Math.max(0, enabled.findIndex((i) => i.id === state.activeId));
          for (let offset = 1; offset <= enabled.length; offset += 1) {
            const candidate = enabled[(startIdx + offset) % enabled.length];
            if (candidate && candidate.label.toLowerCase().startsWith(q)) {
              return { ...state, activeId: candidate.id, anchorId: candidate.id };
            }
          }
          return state;
        }
      }
    },
  });
}
