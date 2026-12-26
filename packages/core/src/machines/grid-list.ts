import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 GridList state machine benchmarked against React Aria `GridList`.
 * Uses canonical `createStoreMachine` with memoized `selectedIds` / `items` arrays
 * for React 18/19 `useSyncExternalStore` stability and StrictMode revival.
 */

export interface GridListItem {
  id: string;
  textValue: string;
  disabled?: boolean;
}

export type GridListSelectionMode = 'none' | 'single' | 'multiple';
export type GridListKeyboardBehavior = 'arrow' | 'tab';

export interface GridListProps {
  items: readonly GridListItem[];
  selectionMode?: GridListSelectionMode;
  keyboardNavigationBehavior?: GridListKeyboardBehavior;
  defaultSelectedIds?: readonly string[];
  selectedIds?: readonly string[];
  disabled?: boolean;
  pageSize?: number;
  typeaheadTimeoutMs?: number;
  now?: () => number;
  onSelectionChange?: (selectedIds: string[]) => void;
  onFocusChange?: (focusedId: string | null) => void;
  onActivate?: (id: string) => void;
}

export interface GridListSnapshot {
  items: readonly GridListItem[];
  focusedId: string | null;
  anchorId: string | null;
  selectedIds: readonly string[];
  innerFocusActive: boolean;
  selectionMode: GridListSelectionMode;
  keyboardNavigationBehavior: GridListKeyboardBehavior;
  disabled: boolean;
}

export type GridListEvent =
  | { type: 'FOCUS_ITEM'; id: string }
  | { type: 'SET_ITEMS'; items: readonly GridListItem[] }
  | { type: 'TOGGLE_SELECT'; id: string; shiftKey?: boolean }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'TYPEAHEAD'; char: string }
  | {
      type: 'KEY_DOWN';
      key: string;
      shiftKey?: boolean;
      ctrlKey?: boolean;
      metaKey?: boolean;
    };

export type GridListMachine = Machine<GridListSnapshot, GridListEvent, GridListProps>;

interface GridListInternalState {
  items: readonly GridListItem[];
  focusedId: string | null;
  anchorId: string | null;
  selectedIds: readonly string[];
  innerFocusActive: boolean;
  typeaheadBuffer: string;
  lastTypeaheadAt: number;
}

function enabledIdsOf(items: readonly GridListItem[]): string[] {
  return items.filter((item) => !item.disabled).map((item) => item.id);
}

function sanitizeSelection(
  raw: readonly string[],
  items: readonly GridListItem[],
  mode: GridListSelectionMode
): readonly string[] {
  if (mode === 'none') return [];
  const valid = new Set(enabledIdsOf(items));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of raw) {
    if (seen.has(id) || !valid.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (mode === 'single') break;
  }
  return out;
}

function findAdjacent(items: readonly GridListItem[], fromId: string | null, delta: number): string | null {
  const enabled = enabledIdsOf(items);
  if (enabled.length === 0) return null;
  if (!fromId) return (delta >= 0 ? enabled[0] : enabled[enabled.length - 1]) ?? null;
  const idx = enabled.indexOf(fromId);
  if (idx === -1) return enabled[0] ?? null;
  const nextIdx = Math.max(0, Math.min(enabled.length - 1, idx + delta));
  return enabled[nextIdx] ?? null;
}

function selectRange(items: readonly GridListItem[], fromId: string, toId: string): string[] {
  const enabled = enabledIdsOf(items);
  const a = enabled.indexOf(fromId);
  const b = enabled.indexOf(toId);
  if (a === -1 || b === -1) return [toId];
  const start = Math.min(a, b);
  const end = Math.max(a, b);
  return enabled.filter((_, idx) => idx >= start && idx <= end);
}

export function createGridListMachine(initialProps: GridListProps): GridListMachine {
  const initItems = initialProps.items;
  const initMode = initialProps.selectionMode ?? 'none';
  const initFirst = enabledIdsOf(initItems)[0] ?? null;

  let cachedSelectedKey = '';
  let cachedSelectedValue: readonly string[] = [];

  return createStoreMachine<
    GridListInternalState,
    GridListEvent,
    GridListProps,
    GridListSnapshot
  >({
    initialProps,
    initialState: {
      items: initItems,
      focusedId: initFirst,
      anchorId: initFirst,
      selectedIds: sanitizeSelection(initialProps.defaultSelectedIds ?? [], initItems, initMode),
      innerFocusActive: false,
      typeaheadBuffer: '',
      lastTypeaheadAt: 0,
    },
    projectSnapshot(state, props) {
      const mode = props.selectionMode ?? 'none';
      const rawSel = props.selectedIds !== undefined ? props.selectedIds : state.selectedIds;
      const selKey = `${mode}|${state.items.length}|${rawSel.join(',')}`;
      if (selKey !== cachedSelectedKey) {
        cachedSelectedKey = selKey;
        cachedSelectedValue = sanitizeSelection(rawSel, state.items, mode);
      }
      return {
        items: state.items,
        focusedId: state.focusedId,
        anchorId: state.anchorId,
        selectedIds: cachedSelectedValue,
        innerFocusActive: state.innerFocusActive,
        selectionMode: mode,
        keyboardNavigationBehavior: props.keyboardNavigationBehavior ?? 'arrow',
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      const mode = props.selectionMode ?? 'none';
      const kbBehavior = props.keyboardNavigationBehavior ?? 'arrow';
      const currentSelected =
        props.selectedIds !== undefined
          ? sanitizeSelection(props.selectedIds, state.items, mode)
          : state.selectedIds;

      const commitSelection = (raw: readonly string[]): readonly string[] => {
        const next = sanitizeSelection(raw, state.items, mode);
        effects.defer(() => props.onSelectionChange?.([...next]));
        return props.selectedIds !== undefined ? state.selectedIds : next;
      };

      const withFocus = (nextId: string | null, anchor = nextId): Partial<GridListInternalState> => {
        if (nextId !== state.focusedId) {
          effects.defer(() => props.onFocusChange?.(nextId));
        }
        return { focusedId: nextId, anchorId: anchor, innerFocusActive: false };
      };

      if (event.type === 'SET_ITEMS') {
        const nextItems = event.items;
        const enabled = enabledIdsOf(nextItems);
        const focusedId =
          state.focusedId !== null && enabled.includes(state.focusedId)
            ? state.focusedId
            : (enabled[0] ?? null);
        const anchorId =
          state.anchorId !== null && enabled.includes(state.anchorId)
            ? state.anchorId
            : focusedId;
        return {
          ...state,
          items: nextItems,
          focusedId,
          anchorId,
          innerFocusActive: focusedId === state.focusedId ? state.innerFocusActive : false,
          selectedIds: sanitizeSelection(state.selectedIds, nextItems, mode),
        };
      }

      if (props.disabled) return state;

      const toggleId = (id: string, shiftKey?: boolean): GridListInternalState => {
        const enabled = enabledIdsOf(state.items);
        if (mode === 'none' || !enabled.includes(id)) return state;
        let nextSel: readonly string[];
        let nextAnchor = state.anchorId;
        if (mode === 'single') {
          nextSel = currentSelected[0] === id ? [] : [id];
        } else if (shiftKey && state.anchorId) {
          nextSel = selectRange(state.items, state.anchorId, id);
        } else {
          const exists = currentSelected.includes(id);
          nextSel = exists ? currentSelected.filter((entry) => entry !== id) : [...currentSelected, id];
          nextAnchor = id;
        }
        return { ...state, anchorId: nextAnchor, selectedIds: commitSelection(nextSel) };
      };

      const handleTypeahead = (char: string): GridListInternalState => {
        if (char.length !== 1) return state;
        const timeoutMs =
          props.typeaheadTimeoutMs !== undefined &&
          Number.isFinite(props.typeaheadTimeoutMs) &&
          props.typeaheadTimeoutMs > 0
            ? props.typeaheadTimeoutMs
            : 600;
        const ts = props.now ? props.now() : Date.now();
        const prefix = (ts - state.lastTypeaheadAt > timeoutMs ? '' : state.typeaheadBuffer) + char.toLowerCase();
        const enabled = state.items.filter((item) => !item.disabled);
        if (enabled.length === 0) return state;
        const startIdx = state.focusedId
          ? enabled.findIndex((item) => item.id === state.focusedId)
          : -1;
        for (let offset = 1; offset <= enabled.length; offset += 1) {
          const candidate = enabled[(startIdx + offset + enabled.length) % enabled.length];
          if (candidate && candidate.textValue.toLowerCase().startsWith(prefix)) {
            return {
              ...state,
              ...withFocus(candidate.id),
              typeaheadBuffer: prefix,
              lastTypeaheadAt: ts,
            };
          }
        }
        return { ...state, typeaheadBuffer: prefix, lastTypeaheadAt: ts };
      };

      switch (event.type) {
        case 'FOCUS_ITEM': {
          if (!enabledIdsOf(state.items).includes(event.id)) return state;
          return { ...state, ...withFocus(event.id) };
        }
        case 'TOGGLE_SELECT':
          return toggleId(event.id, event.shiftKey);
        case 'SELECT_ALL': {
          if (mode !== 'multiple') return state;
          return { ...state, selectedIds: commitSelection(enabledIdsOf(state.items)) };
        }
        case 'CLEAR_SELECTION': {
          if (mode === 'none') return state;
          return { ...state, selectedIds: commitSelection([]) };
        }
        case 'TYPEAHEAD':
          return handleTypeahead(event.char);
        case 'KEY_DOWN': {
          const pageSize =
            props.pageSize !== undefined && Number.isFinite(props.pageSize) && props.pageSize > 0
              ? Math.floor(props.pageSize)
              : 5;

          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
            if (mode !== 'multiple') return state;
            return { ...state, selectedIds: commitSelection(enabledIdsOf(state.items)) };
          }

          switch (event.key) {
            case 'ArrowDown':
            case 'ArrowUp': {
              const delta = event.key === 'ArrowDown' ? 1 : -1;
              const next = findAdjacent(state.items, state.focusedId, delta);
              if (!next) return state;
              if (event.shiftKey && mode === 'multiple' && state.anchorId) {
                const ranged = selectRange(state.items, state.anchorId, next);
                return {
                  ...state,
                  ...withFocus(next, state.anchorId),
                  selectedIds: commitSelection(ranged),
                };
              }
              return { ...state, ...withFocus(next) };
            }
            case 'PageDown':
            case 'PageUp': {
              const delta = event.key === 'PageDown' ? pageSize : -pageSize;
              const next = findAdjacent(state.items, state.focusedId, delta);
              return next ? { ...state, ...withFocus(next) } : state;
            }
            case 'Home': {
              const first = enabledIdsOf(state.items)[0];
              return first ? { ...state, ...withFocus(first) } : state;
            }
            case 'End': {
              const enabled = enabledIdsOf(state.items);
              const last = enabled[enabled.length - 1];
              return last ? { ...state, ...withFocus(last) } : state;
            }
            case 'ArrowRight':
              if (kbBehavior === 'arrow' && state.focusedId) {
                return { ...state, innerFocusActive: true };
              }
              return state;
            case 'ArrowLeft':
              if (kbBehavior === 'arrow' && state.innerFocusActive) {
                return { ...state, innerFocusActive: false };
              }
              return state;
            case 'Escape':
              if (state.innerFocusActive) {
                return { ...state, innerFocusActive: false };
              }
              return mode === 'none' ? state : { ...state, selectedIds: commitSelection([]) };
            case ' ':
            case 'Spacebar':
              return state.focusedId ? toggleId(state.focusedId, event.shiftKey) : state;
            case 'Enter': {
              if (!state.focusedId) return state;
              const nextState =
                mode !== 'none' ? toggleId(state.focusedId, event.shiftKey) : state;
              const activeId = state.focusedId;
              effects.defer(() => props.onActivate?.(activeId));
              return nextState;
            }
            default:
              if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
                return handleTypeahead(event.key);
              }
              return state;
          }
        }
      }
    },
  });
}
