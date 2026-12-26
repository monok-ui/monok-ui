import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 DisclosureGroup state machine benchmarked against React Aria `DisclosureGroup`.
 */

export interface DisclosureGroupProps {
  itemIds: readonly string[];
  allowsMultipleExpanded?: boolean;
  defaultExpandedIds?: readonly string[];
  disabled?: boolean;
  onExpandedChange?: (expandedIds: string[]) => void;
}

export interface DisclosureGroupSnapshot {
  expandedIds: readonly string[];
  allowsMultipleExpanded: boolean;
  disabled: boolean;
}

export type DisclosureGroupEvent =
  | { type: 'TOGGLE'; id: string }
  | { type: 'EXPAND'; id: string }
  | { type: 'COLLAPSE'; id: string }
  | { type: 'EXPAND_ALL' }
  | { type: 'COLLAPSE_ALL' };

export type DisclosureGroupMachine = Machine<
  DisclosureGroupSnapshot,
  DisclosureGroupEvent,
  DisclosureGroupProps
>;

interface DisclosureGroupInternalState {
  expandedIds: readonly string[];
}

export function createDisclosureGroupMachine(
  initialProps: DisclosureGroupProps
): DisclosureGroupMachine {
  const allowed = new Set(initialProps.itemIds);
  const initMulti = Boolean(initialProps.allowsMultipleExpanded);
  const initExpanded: string[] = [];
  for (const id of initialProps.defaultExpandedIds ?? []) {
    if (!allowed.has(id) || initExpanded.includes(id)) continue;
    initExpanded.push(id);
    if (!initMulti) break;
  }

  return createStoreMachine<
    DisclosureGroupInternalState,
    DisclosureGroupEvent,
    DisclosureGroupProps,
    DisclosureGroupSnapshot
  >({
    initialProps,
    initialState: { expandedIds: initExpanded },
    projectSnapshot(state, props) {
      return {
        expandedIds: state.expandedIds,
        allowsMultipleExpanded: Boolean(props.allowsMultipleExpanded),
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const multi = Boolean(props.allowsMultipleExpanded);
      const validIds = props.itemIds;

      const commit = (next: readonly string[]): DisclosureGroupInternalState => {
        effects.defer(() => props.onExpandedChange?.([...next]));
        return { expandedIds: next };
      };

      switch (event.type) {
        case 'TOGGLE': {
          if (!validIds.includes(event.id)) return state;
          const isOpen = state.expandedIds.includes(event.id);
          if (isOpen) {
            return commit(state.expandedIds.filter((id) => id !== event.id));
          }
          return commit(multi ? [...state.expandedIds, event.id] : [event.id]);
        }
        case 'EXPAND': {
          if (!validIds.includes(event.id) || state.expandedIds.includes(event.id)) return state;
          return commit(multi ? [...state.expandedIds, event.id] : [event.id]);
        }
        case 'COLLAPSE': {
          if (!state.expandedIds.includes(event.id)) return state;
          return commit(state.expandedIds.filter((id) => id !== event.id));
        }
        case 'EXPAND_ALL':
          if (!multi) return state;
          return commit([...validIds]);
        case 'COLLAPSE_ALL':
          if (state.expandedIds.length === 0) return state;
          return commit([]);
      }
    },
  });
}
