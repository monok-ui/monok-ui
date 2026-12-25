import { createStoreMachine, type Machine } from '../kernel.js';

export type InboxFilter = 'all' | 'unread' | 'archived';

export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  timestampMs: number;
  read: boolean;
  archived: boolean;
  tone?: 'info' | 'success' | 'warning' | 'danger';
}

export interface NotificationInboxProps {
  defaultItems?: readonly NotificationItem[];
  defaultFilter?: InboxFilter;
  onUnreadCountChange?: (count: number) => void;
}

export interface NotificationInboxSnapshot {
  filter: InboxFilter;
  unreadCount: number;
  totalCount: number;
  archivedCount: number;
  visibleItems: NotificationItem[];
  canUndoArchive: boolean;
}

export type NotificationInboxEvent =
  | { type: 'SET_FILTER'; filter: InboxFilter }
  | { type: 'MARK_READ'; id: string }
  | { type: 'MARK_UNREAD'; id: string }
  | { type: 'MARK_ALL_READ' }
  | { type: 'ARCHIVE'; id: string }
  | { type: 'UNDO_ARCHIVE' }
  | { type: 'ADD_ITEM'; item: NotificationItem };

export type NotificationInboxMachine = Machine<
  NotificationInboxSnapshot,
  NotificationInboxEvent,
  NotificationInboxProps
>;

interface InboxInternalState {
  items: NotificationItem[];
  filter: InboxFilter;
  lastArchivedId: string | null;
  cachedKey: string;
  cachedVisible: NotificationItem[];
}

function filterInboxItems(items: readonly NotificationItem[], filter: InboxFilter): NotificationItem[] {
  if (filter === 'archived') return items.filter((i) => i.archived);
  if (filter === 'unread') return items.filter((i) => !i.archived && !i.read);
  return items.filter((i) => !i.archived);
}

/**
 * Pure zero-DOM Linear / Novu-inspired `NotificationInbox` state machine.
 * Handles `all`/`unread`/`archived` tabs, `markAllRead`, undoable archive,
 * live `unreadCount`, and memoized `visibleItems` projection (Gate 7 safe).
 */
export function createNotificationInboxMachine(
  initialProps: NotificationInboxProps = {}
): NotificationInboxMachine {
  const initItems = (initialProps.defaultItems ?? []).map((i) => ({ ...i }));

  const project = (state: InboxInternalState): NotificationInboxSnapshot => {
    let unreadCount = 0;
    let archivedCount = 0;
    for (const item of state.items) {
      if (item.archived) archivedCount += 1;
      else if (!item.read) unreadCount += 1;
    }
    const key = `${state.filter}\u0001${state.items.map((i) => `${i.id}:${i.read ? 1 : 0}:${i.archived ? 1 : 0}`).join('|')}`;
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedVisible = filterInboxItems(state.items, state.filter);
    }
    return {
      filter: state.filter,
      unreadCount,
      totalCount: state.items.length - archivedCount,
      archivedCount,
      visibleItems: state.cachedVisible,
      canUndoArchive: state.lastArchivedId !== null,
    };
  };

  return createStoreMachine<
    InboxInternalState,
    NotificationInboxEvent,
    NotificationInboxProps,
    NotificationInboxSnapshot
  >({
    initialProps,
    initialState: {
      items: initItems,
      filter: initialProps.defaultFilter ?? 'all',
      lastArchivedId: null,
      cachedKey: '',
      cachedVisible: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const countUnread = (list: readonly NotificationItem[]) =>
        list.reduce((acc, i) => (!i.archived && !i.read ? acc + 1 : acc), 0);
      const prevUnread = countUnread(state.items);

      const commitItems = (nextItems: NotificationItem[], lastArchivedId = state.lastArchivedId) => {
        const nextUnread = countUnread(nextItems);
        if (nextUnread !== prevUnread) {
          effects.defer(() => props.onUnreadCountChange?.(nextUnread));
        }
        return { ...state, items: nextItems, lastArchivedId, cachedKey: '' };
      };

      if (event.type === 'SET_FILTER') {
        if (event.filter === state.filter) return state;
        return { ...state, filter: event.filter, cachedKey: '' };
      }

      if (event.type === 'MARK_READ' || event.type === 'MARK_UNREAD') {
        const targetRead = event.type === 'MARK_READ';
        let changed = false;
        const next = state.items.map((item) => {
          if (item.id === event.id && item.read !== targetRead) {
            changed = true;
            return { ...item, read: targetRead };
          }
          return item;
        });
        return changed ? commitItems(next) : state;
      }

      if (event.type === 'MARK_ALL_READ') {
        let changed = false;
        const next = state.items.map((item) => {
          if (!item.archived && !item.read) {
            changed = true;
            return { ...item, read: true };
          }
          return item;
        });
        return changed ? commitItems(next) : state;
      }

      if (event.type === 'ARCHIVE') {
        let changed = false;
        const next = state.items.map((item) => {
          if (item.id === event.id && !item.archived) {
            changed = true;
            return { ...item, archived: true };
          }
          return item;
        });
        return changed ? commitItems(next, event.id) : state;
      }

      if (event.type === 'UNDO_ARCHIVE') {
        if (!state.lastArchivedId) return state;
        const id = state.lastArchivedId;
        const next = state.items.map((item) =>
          item.id === id ? { ...item, archived: false } : item
        );
        return commitItems(next, null);
      }

      if (event.type === 'ADD_ITEM') {
        if (state.items.some((i) => i.id === event.item.id)) return state;
        return commitItems([{ ...event.item }, ...state.items]);
      }

      return state;
    },
  });
}
