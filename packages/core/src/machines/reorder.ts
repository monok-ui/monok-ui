import { createStoreMachine, type Machine } from '../kernel.js';
import { formatMessage, MONOK_MESSAGES, type MonokMessages } from './i18n.js';

export interface ReorderItemSpec {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface ReorderMoveDetails {
  id: string;
  fromIndex: number;
  toIndex: number;
}

export interface ReorderProps {
  items: readonly ReorderItemSpec[];
  disabled?: boolean;
  messages?: Partial<
    Pick<
      MonokMessages,
      'reorderPickedUp' | 'reorderMoved' | 'reorderDropped' | 'reorderCancelled'
    >
  >;
  onReorder?: (orderedIds: string[], details: ReorderMoveDetails) => void;
  onAnnouncement?: (message: string) => void;
}

export interface ReorderItemSnapshot {
  id: string;
  label: string;
  index: number;
  disabled: boolean;
  isActive: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export interface ReorderSnapshot {
  state: 'idle' | 'dragging';
  activeId: string | null;
  originIndex: number | null;
  orderedIds: string[];
  items: ReorderItemSnapshot[];
  announcement: string;
  disabled: boolean;
}

export type ReorderEvent =
  | { type: 'PICK_UP'; id: string }
  | { type: 'MOVE_PREV' }
  | { type: 'MOVE_NEXT' }
  | { type: 'MOVE_TO'; index: number }
  | { type: 'MOVE_ITEM'; id: string; delta: -1 | 1 }
  | { type: 'DROP' }
  | { type: 'CANCEL' }
  | { type: 'SYNC_ITEMS'; items: readonly ReorderItemSpec[] };

export type ReorderMachine = Machine<ReorderSnapshot, ReorderEvent, ReorderProps>;

interface ReorderInternalState {
  orderedIds: string[];
  activeId: string | null;
  originIndex: number | null;
  announcement: string;
  cachedKey: string;
  cachedItems: ReorderItemSnapshot[];
  cachedIds: string[];
}

/**
 * Pure immutable array reorder helper returning a shallow copy with the item at
 * `fromIndex` moved to `toIndex`.
 */
export function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (items.length === 0) return [];
  const safeFrom = Math.max(0, Math.min(items.length - 1, Math.floor(fromIndex)));
  const safeTo = Math.max(0, Math.min(items.length - 1, Math.floor(toIndex)));
  if (safeFrom === safeTo) return [...items];
  const next = [...items];
  const [moved] = next.splice(safeFrom, 1);
  if (moved !== undefined) {
    next.splice(safeTo, 0, moved);
  }
  return next;
}

/**
 * Pure immutable single-step reorder helper (`delta = -1` up / `+1` down).
 */
export function moveItemByDelta<T>(items: readonly T[], index: number, delta: -1 | 1): T[] {
  return moveItem(items, index, index + delta);
}

function getAdjacentSlot(
  orderedIds: readonly string[],
  fromIndex: number,
  delta: -1 | 1
): number | null {
  const next = fromIndex + delta;
  return next >= 0 && next < orderedIds.length ? next : null;
}

function resolveIds(currentIds: readonly string[], items: readonly ReorderItemSpec[]): string[] {
  const valid = new Set(items.map((item) => item.id));
  const kept = currentIds.filter((id) => valid.has(id));
  const keptSet = new Set(kept);
  for (const item of items) {
    if (!keptSet.has(item.id)) kept.push(item.id);
  }
  return kept;
}

/**
 * Pure zero-DOM WCAG 2.5.7 compliant list reorder state machine.
 * Supports keyboard lift/arrow/drop/Escape-revert AND single-pointer `MOVE_ITEM` buttons
 * with polite live-region announcements and memoized snapshot projections.
 */
export function createReorderMachine(initialProps: ReorderProps): ReorderMachine {
  const defaults = MONOK_MESSAGES['en-US'];

  const makeMap = (props: ReorderProps): Map<string, ReorderItemSpec> => {
    const map = new Map<string, ReorderItemSpec>();
    for (const item of props.items) {
      map.set(item.id, item);
    }
    return map;
  };

  const formatAnnounce = (
    props: ReorderProps,
    key: 'reorderPickedUp' | 'reorderMoved' | 'reorderDropped' | 'reorderCancelled',
    label: string,
    position: number,
    total: number
  ): string => {
    const tpl = props.messages?.[key] ?? defaults[key];
    return formatMessage(tpl, { label, position, total });
  };

  const project = (state: ReorderInternalState, props: ReorderProps): ReorderSnapshot => {
    const itemMap = makeMap(props);
    const orderedIds = resolveIds(state.orderedIds, props.items);
    const disabled = Boolean(props.disabled);
    const sig = JSON.stringify({
      orderedIds,
      activeId: state.activeId,
      disabled,
      meta: props.items.map((i) => [i.id, i.label, Boolean(i.disabled)]),
    });
    if (state.cachedKey !== sig) {
      state.cachedKey = sig;
      state.cachedIds = orderedIds;
      state.cachedItems = orderedIds.map((id, index) => {
        const spec = itemMap.get(id)!;
        const itemDisabled = disabled || Boolean(spec.disabled);
        return {
          id: spec.id,
          label: spec.label,
          index,
          disabled: itemDisabled,
          isActive: state.activeId === spec.id,
          canMoveUp: !itemDisabled && getAdjacentSlot(orderedIds, index, -1) !== null,
          canMoveDown: !itemDisabled && getAdjacentSlot(orderedIds, index, 1) !== null,
        };
      });
    }

    return {
      state: state.activeId !== null ? 'dragging' : 'idle',
      activeId: state.activeId,
      originIndex: state.originIndex,
      orderedIds: state.cachedIds,
      items: state.cachedItems,
      announcement: state.announcement,
      disabled,
    };
  };

  return createStoreMachine<
    ReorderInternalState,
    ReorderEvent,
    ReorderProps,
    ReorderSnapshot
  >({
    initialProps,
    initialState: {
      orderedIds: initialProps.items.map((i) => i.id),
      activeId: null,
      originIndex: null,
      announcement: '',
      cachedKey: '',
      cachedItems: [],
      cachedIds: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const itemMap = makeMap(props);
      const ids = resolveIds(state.orderedIds, props.items);

      if (event.type === 'SYNC_ITEMS') {
        const synced = event.items.map((i) => i.id);
        return { ...state, orderedIds: synced, activeId: null, originIndex: null, cachedKey: '' };
      }

      if (props.disabled) return state;

      if (event.type === 'PICK_UP') {
        const spec = itemMap.get(event.id);
        if (!spec || spec.disabled) return state;
        const originIndex = ids.indexOf(event.id);
        if (originIndex === -1) return state;
        const msg = formatAnnounce(props, 'reorderPickedUp', spec.label, originIndex + 1, ids.length);
        effects.defer(() => props.onAnnouncement?.(msg));
        return {
          ...state,
          orderedIds: ids,
          activeId: event.id,
          originIndex,
          announcement: msg,
          cachedKey: '',
        };
      }

      if (event.type === 'MOVE_ITEM') {
        const spec = itemMap.get(event.id);
        if (!spec || spec.disabled) return state;
        const fromIndex = ids.indexOf(event.id);
        if (fromIndex === -1) return state;
        const toIndex = getAdjacentSlot(ids, fromIndex, event.delta);
        if (toIndex === null) return state;
        const nextIds = moveItem(ids, fromIndex, toIndex);
        const msg = formatAnnounce(props, 'reorderMoved', spec.label, toIndex + 1, nextIds.length);
        effects.defer(() => {
          props.onReorder?.(nextIds, { id: event.id, fromIndex, toIndex });
          props.onAnnouncement?.(msg);
        });
        return {
          ...state,
          orderedIds: nextIds,
          activeId: null,
          originIndex: null,
          announcement: msg,
          cachedKey: '',
        };
      }

      if (state.activeId === null) return state;
      const activeSpec = itemMap.get(state.activeId);
      const currentIndex = ids.indexOf(state.activeId);
      if (!activeSpec || currentIndex === -1) {
        return { ...state, activeId: null, originIndex: null, cachedKey: '' };
      }

      if (event.type === 'MOVE_PREV' || event.type === 'MOVE_NEXT') {
        const delta: -1 | 1 = event.type === 'MOVE_PREV' ? -1 : 1;
        const toIndex = getAdjacentSlot(ids, currentIndex, delta);
        if (toIndex === null) return state;
        const nextIds = moveItem(ids, currentIndex, toIndex);
        const msg = formatAnnounce(props, 'reorderMoved', activeSpec.label, toIndex + 1, nextIds.length);
        effects.defer(() => props.onAnnouncement?.(msg));
        return {
          ...state,
          orderedIds: nextIds,
          announcement: msg,
          cachedKey: '',
        };
      }

      if (event.type === 'MOVE_TO') {
        const target = Math.max(0, Math.min(ids.length - 1, Math.floor(event.index)));
        if (target === currentIndex) return state;
        const nextIds = moveItem(ids, currentIndex, target);
        const msg = formatAnnounce(props, 'reorderMoved', activeSpec.label, target + 1, nextIds.length);
        effects.defer(() => props.onAnnouncement?.(msg));
        return {
          ...state,
          orderedIds: nextIds,
          announcement: msg,
          cachedKey: '',
        };
      }

      if (event.type === 'DROP') {
        const origin = state.originIndex ?? currentIndex;
        const msg = formatAnnounce(props, 'reorderDropped', activeSpec.label, currentIndex + 1, ids.length);
        effects.defer(() => {
          if (currentIndex !== origin) {
            props.onReorder?.(ids, { id: activeSpec.id, fromIndex: origin, toIndex: currentIndex });
          }
          props.onAnnouncement?.(msg);
        });
        return {
          ...state,
          orderedIds: ids,
          activeId: null,
          originIndex: null,
          announcement: msg,
          cachedKey: '',
        };
      }

      if (event.type === 'CANCEL') {
        const origin = state.originIndex ?? currentIndex;
        const reverted = moveItem(ids, currentIndex, origin);
        const msg = formatAnnounce(props, 'reorderCancelled', activeSpec.label, origin + 1, reverted.length);
        effects.defer(() => props.onAnnouncement?.(msg));
        return {
          ...state,
          orderedIds: reverted,
          activeId: null,
          originIndex: null,
          announcement: msg,
          cachedKey: '',
        };
      }

      return state;
    },
  });
}
