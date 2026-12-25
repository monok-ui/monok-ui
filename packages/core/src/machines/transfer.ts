import { createStoreMachine, type Machine } from '../kernel.js';

export interface TransferItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TransferProps {
  items: TransferItem[];
  targetIds?: string[];
  defaultTargetIds?: string[];
  onTargetChange?: (targetIds: string[]) => void;
}

interface TransferInternalState {
  targetIds: string[];
}

export interface TransferSnapshot {
  targetIds: string[];
  sourceItems: TransferItem[];
  targetItems: TransferItem[];
}

export type TransferEvent =
  | { type: 'MOVE_TO_TARGET'; ids: string[] }
  | { type: 'MOVE_TO_SOURCE'; ids: string[] }
  | { type: 'MOVE_ALL_TO_TARGET' }
  | { type: 'MOVE_ALL_TO_SOURCE' };

export type TransferMachine = Machine<TransferSnapshot, TransferEvent, TransferProps>;

/**
 * Pure zero-DOM Behavior Contract `@monok/transfer@1` (AntD / SaaS dual-list shuttle).
 */
export function createTransferMachine(initialProps: TransferProps): TransferMachine {
  let cachedKey = '';
  let cachedSource: TransferItem[] = [];
  let cachedTarget: TransferItem[] = [];

  const split = (items: TransferItem[], targetIds: string[]) => {
    const key = `${JSON.stringify(items)}\u0001${targetIds.join('\u0000')}`;
    if (key !== cachedKey) {
      cachedKey = key;
      const set = new Set(targetIds);
      cachedSource = items.filter((i) => !set.has(i.id));
      cachedTarget = items.filter((i) => set.has(i.id));
    }
    return { sourceItems: cachedSource, targetItems: cachedTarget };
  };

  const project = (internal: TransferInternalState, props: TransferProps): TransferSnapshot => {
    const targetIds = props.targetIds ?? internal.targetIds;
    const { sourceItems, targetItems } = split(props.items, targetIds);
    return { targetIds, sourceItems, targetItems };
  };

  return createStoreMachine<TransferInternalState, TransferEvent, TransferProps, TransferSnapshot>({
    initialProps,
    initialState: { targetIds: [...(initialProps.targetIds ?? initialProps.defaultTargetIds ?? [])] },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (!next.targetIds) return state;
      return next.targetIds === state.targetIds ? state : { targetIds: [...next.targetIds] };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const current = new Set(snap.targetIds);

      const commit = (next: string[]) => {
        if (
          next.length === snap.targetIds.length &&
          next.every((id, idx) => id === snap.targetIds[idx])
        ) {
          return state;
        }
        effects.defer(() => props.onTargetChange?.(next));
        return props.targetIds !== undefined ? state : { targetIds: next };
      };

      switch (event.type) {
        case 'MOVE_TO_TARGET': {
          for (const id of event.ids) {
            const item = props.items.find((i) => i.id === id);
            if (item && !item.disabled) current.add(id);
          }
          return commit(Array.from(current));
        }
        case 'MOVE_TO_SOURCE': {
          for (const id of event.ids) {
            const item = props.items.find((i) => i.id === id);
            if (item && !item.disabled) current.delete(id);
          }
          return commit(Array.from(current));
        }
        case 'MOVE_ALL_TO_TARGET': {
          for (const item of props.items) {
            if (!item.disabled) current.add(item.id);
          }
          return commit(Array.from(current));
        }
        case 'MOVE_ALL_TO_SOURCE': {
          for (const item of props.items) {
            if (!item.disabled) current.delete(item.id);
          }
          return commit(Array.from(current));
        }
        default:
          return state;
      }
    },
  });
}
