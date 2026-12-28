import { createStoreMachine, type Machine } from '../kernel.js';
import {
  createInitialPresence,
  reducePresence,
  type PresenceMode,
  type PresencePhase,
  type PresenceState,
} from '../primitives/presence.js';
import { findTypeaheadMatch } from '../primitives/typeahead.js';

export interface MenuItemSpec {
  /** Unique id of the action. */
  id: string;
  /** Visible text, also used for typing to find an item. */
  label: string;
  /** Skipped by the keyboard and not selectable. */
  disabled?: boolean;
  /** Marks an action that deletes or cannot be undone. */
  destructive?: boolean;
}

/**
 * Pure Behavior Contract `@monok/menu@1` (DropdownMenu / ContextMenu).
 */
export interface MenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  items: MenuItemSpec[];
  presenceMode?: PresenceMode;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: MenuItemSpec) => void;
}

interface MenuInternalState {
  presence: PresenceState;
  highlightedId: string | null;
}

export interface MenuSnapshot {
  open: boolean;
  present: boolean;
  phase: PresencePhase;
  highlightedId: string | null;
}

export type MenuEvent =
  | { type: 'OPEN'; focusFirst?: boolean }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'HIGHLIGHT'; id: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' }
  | { type: 'TYPEAHEAD'; char: string }
  | { type: 'SELECT'; id?: string }
  | { type: 'EXIT_COMPLETE'; transitionId?: number };

export type MenuMachine = Machine<MenuSnapshot, MenuEvent, MenuProps>;

export function createMenuMachine(initialProps: MenuProps): MenuMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;
  const project = (internal: MenuInternalState, props: MenuProps): MenuSnapshot => {
    const mode = props.presenceMode ?? 'immediate';
    let p = internal.presence;
    if (props.open !== undefined && props.open !== p.open) {
      p = reducePresence(p, props.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode }, mode);
    }
    return {
      open: p.open,
      present: p.present,
      phase: p.phase,
      highlightedId: internal.highlightedId,
    };
  };

  return createStoreMachine<MenuInternalState, MenuEvent, MenuProps, MenuSnapshot>({
    initialProps,
    initialState: {
      presence: createInitialPresence(initialOpen),
      highlightedId: null,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      if (next.open === undefined || next.open === state.presence.open) return state;
      const mode = next.presenceMode ?? 'immediate';
      return {
        ...state,
        presence: reducePresence(
          state.presence,
          next.open ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
          mode
        ),
      };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const mode = props.presenceMode ?? 'immediate';
      const enabled = props.items.filter((i) => !i.disabled);

      switch (event.type) {
        case 'OPEN': {
          if (snap.open) return state;
          const first = event.focusFirst === false ? null : enabled[0]?.id ?? null;
          effects.defer(() => props.onOpenChange?.(true));
          return props.open !== undefined
            ? { ...state, highlightedId: first }
            : { presence: reducePresence(state.presence, { type: 'OPEN', mode }, mode), highlightedId: first };
        }
        case 'CLOSE': {
          if (!snap.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return props.open !== undefined
            ? { ...state, highlightedId: null }
            : { presence: reducePresence(state.presence, { type: 'CLOSE', mode }, mode), highlightedId: null };
        }
        case 'TOGGLE': {
          const nextOpen = !snap.open;
          effects.defer(() => props.onOpenChange?.(nextOpen));
          return props.open !== undefined
            ? state
            : {
                presence: reducePresence(
                  state.presence,
                  nextOpen ? { type: 'OPEN', mode } : { type: 'CLOSE', mode },
                  mode
                ),
                highlightedId: nextOpen ? enabled[0]?.id ?? null : null,
              };
        }
        case 'HIGHLIGHT':
          return enabled.some((i) => i.id === event.id)
            ? { ...state, highlightedId: event.id }
            : state;
        case 'NAVIGATE': {
          if (enabled.length === 0) return state;
          const idx = enabled.findIndex((i) => i.id === state.highlightedId);
          let nextIdx = 0;
          if (event.direction === 'first') nextIdx = 0;
          else if (event.direction === 'last') nextIdx = enabled.length - 1;
          else if (event.direction === 'next') nextIdx = idx >= 0 ? (idx + 1) % enabled.length : 0;
          else nextIdx = idx >= 0 ? (idx - 1 + enabled.length) % enabled.length : enabled.length - 1;
          return { ...state, highlightedId: enabled[nextIdx]!.id };
        }
        case 'TYPEAHEAD': {
          const current = enabled.findIndex((i) => i.id === state.highlightedId);
          const hit = findTypeaheadMatch(enabled, current, event.char);
          return hit ? { ...state, highlightedId: hit.id } : state;
        }
        case 'SELECT': {
          const targetId = event.id ?? state.highlightedId;
          const hit = enabled.find((i) => i.id === targetId);
          if (!hit) return state;
          effects.defer(() => {
            props.onSelect?.(hit);
            props.onOpenChange?.(false);
          });
          return props.open !== undefined
            ? { ...state, highlightedId: null }
            : { presence: reducePresence(state.presence, { type: 'CLOSE', mode }, mode), highlightedId: null };
        }
        case 'EXIT_COMPLETE': {
          const nextPresence = reducePresence(state.presence, event, mode);
          return nextPresence === state.presence ? state : { ...state, presence: nextPresence };
        }
        default:
          return state;
      }
    },
  });
}

export interface MenuSubmenuEntrySpec<TEntry = unknown> extends MenuItemSpec {
  type: 'submenu';
  items: TEntry[];
}

export interface MenuLevel<TEntry> {
  /** Entries of the level currently shown. */
  items: TEntry[];
  /** Label of the open submenu, or `undefined` on the first level. */
  title: string | undefined;
  /** Id of the submenu row that opened this level, or `undefined` on the first level. */
  parentId: string | undefined;
  /** Number of open submenu levels (0 on the first level). */
  depth: number;
}

/** Whether an entry opens a menu of its own. */
export const isSubmenuEntry = (entry: unknown): entry is MenuSubmenuEntrySpec =>
  typeof entry === 'object' &&
  entry !== null &&
  (entry as { type?: unknown }).type === 'submenu' &&
  Array.isArray((entry as { items?: unknown }).items);

/** Whether an entry can be chosen, unlike a separator or a label. */
export const isActionEntry = (entry: unknown): entry is MenuItemSpec => {
  if (typeof entry !== 'object' || entry === null) return false;
  const type = (entry as { type?: unknown }).type;
  return type !== 'separator' && type !== 'label';
};

/** Walks `path` of submenu ids and returns the entries, title, and depth of the shown level. */
export function resolveMenuLevel<TEntry>(
  root: readonly TEntry[],
  path: readonly string[]
): MenuLevel<TEntry> {
  let items = root as TEntry[];
  let title: string | undefined;
  let parentId: string | undefined;
  let depth = 0;
  for (const id of path) {
    const next = items.find(
      (entry): entry is TEntry & MenuSubmenuEntrySpec<TEntry> => isSubmenuEntry(entry) && entry.id === id
    );
    if (!next) break;
    items = next.items;
    title = next.label;
    parentId = next.id;
    depth += 1;
  }
  return { items, title, parentId, depth };
}

/** Filters a level's entries down to actionable items and submenus for the menu machine. */
export function menuLevelActions<TEntry>(entries: readonly TEntry[]): MenuItemSpec[] {
  return entries.filter((entry): entry is TEntry & MenuItemSpec => isActionEntry(entry));
}
