import { createStoreMachine, type Machine } from '../kernel.js';
import { scoreSearchMatch } from './search-rank.js';

export interface CommandItemSpec {
  /** Unique id of the command. */
  id: string;
  /** Visible text, also searched. */
  label: string;
  /** Other words that find this command. Not shown. */
  keywords?: string[];
  /** Heading it is listed under. Searched too. */
  group?: string;
  /** Shown, but skipped by the keyboard and not selectable. */
  disabled?: boolean;
}

/**
 * Pure Behavior Contract `@monok/command-palette@1` (⌘K / Ctrl+K launcher).
 */
export interface CommandPaletteProps {
  open?: boolean;
  defaultOpen?: boolean;
  query?: string;
  items: CommandItemSpec[];
  onOpenChange?: (open: boolean) => void;
  onQueryChange?: (query: string) => void;
  onSelect?: (item: CommandItemSpec) => void;
}

interface CommandInternalState {
  open: boolean;
  query: string;
  activeId: string | null;
  cachedKey: string;
  cachedItems: CommandItemSpec[];
}

export interface CommandPaletteSnapshot {
  open: boolean;
  query: string;
  filteredItems: CommandItemSpec[];
  activeId: string | null;
}

export type CommandPaletteEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'SET_QUERY'; query: string }
  | { type: 'SET_ACTIVE'; id: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' }
  | { type: 'EXECUTE'; id?: string };

export type CommandPaletteMachine = Machine<
  CommandPaletteSnapshot,
  CommandPaletteEvent,
  CommandPaletteProps
>;

function filterItems(items: CommandItemSpec[], query: string): CommandItemSpec[] {
  const q = query.trim().toLowerCase();
  const score = (item: CommandItemSpec): number => {
    const best = (words: string[]) =>
      Math.max(0, ...words.filter((word) => word.toLowerCase().includes(q)).map((word) => scoreSearchMatch(word, q)));
    // A match in the heading fits every command below it, so it counts less than one in a command.
    return best([item.label, ...(item.keywords ?? [])]) || best([item.group ?? '']) / 1000;
  };
  const matches = q
    ? items
        .map((item) => ({ item, score: score(item) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.item)
    : items;
  // Commands of one group stay together, so the arrow keys follow the order on screen. The group
  // with the best match comes first.
  const groups = new Map<string, CommandItemSpec[]>();
  for (const item of matches) {
    const group = groups.get(item.group ?? '');
    if (group) group.push(item);
    else groups.set(item.group ?? '', [item]);
  }
  return [...groups.values()].flat();
}

function firstEnabledId(items: CommandItemSpec[]): string | null {
  return items.find((i) => !i.disabled)?.id ?? null;
}

export function createCommandPaletteMachine(
  initialProps: CommandPaletteProps
): CommandPaletteMachine {
  const initialOpen = initialProps.open ?? initialProps.defaultOpen ?? false;
  const initialQuery = initialProps.query ?? '';
  const initialFiltered = filterItems(initialProps.items, initialQuery);

  const project = (
    internal: CommandInternalState,
    props: CommandPaletteProps
  ): CommandPaletteSnapshot => {
    const open = props.open !== undefined ? props.open : internal.open;
    const query = props.query !== undefined ? props.query : internal.query;
    const cachedKey = JSON.stringify({
      q: query,
      items: props.items.map((i) => [i.id, i.label, i.group ?? '', Boolean(i.disabled), i.keywords ?? []]),
    });
    if (internal.cachedKey !== cachedKey) {
      internal.cachedKey = cachedKey;
      internal.cachedItems = filterItems(props.items, query);
    }
    const filteredItems = internal.cachedItems;
    const activeValid =
      internal.activeId !== null &&
      filteredItems.some((item) => item.id === internal.activeId && !item.disabled);
    return {
      open,
      query,
      filteredItems,
      activeId: activeValid ? internal.activeId : firstEnabledId(filteredItems),
    };
  };

  return createStoreMachine<
    CommandInternalState,
    CommandPaletteEvent,
    CommandPaletteProps,
    CommandPaletteSnapshot
  >({
    initialProps,
    initialState: {
      open: initialOpen,
      query: initialQuery,
      activeId: firstEnabledId(initialFiltered),
      cachedKey: '',
      cachedItems: [],
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const open = next.open !== undefined ? next.open : state.open;
      // Like closing it by hand, closing it through `open` starts the next search empty.
      const closed = state.open && !open;
      const query = next.query !== undefined ? next.query : closed ? '' : state.query;
      if (open === state.open && query === state.query) return state;
      return { ...state, open, query, activeId: open === state.open ? state.activeId : null };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const enabled = snap.filteredItems.filter((item) => !item.disabled);

      switch (event.type) {
        case 'OPEN':
          if (snap.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          return props.open !== undefined
            ? { ...state, activeId: firstEnabledId(snap.filteredItems) }
            : { ...state, open: true, activeId: firstEnabledId(snap.filteredItems) };
        case 'CLOSE':
          if (!snap.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return props.open !== undefined
            ? { ...state, query: '' }
            : { ...state, open: false, query: '' };
        case 'TOGGLE': {
          const nextOpen = !snap.open;
          effects.defer(() => props.onOpenChange?.(nextOpen));
          return props.open !== undefined
            ? state
            : { ...state, open: nextOpen, query: nextOpen ? state.query : '', activeId: null };
        }
        case 'SET_QUERY': {
          const nextFiltered = filterItems(props.items, event.query);
          effects.defer(() => props.onQueryChange?.(event.query));
          return {
            ...state,
            query: props.query !== undefined ? state.query : event.query,
            activeId: firstEnabledId(nextFiltered),
          };
        }
        case 'SET_ACTIVE':
          return { ...state, activeId: event.id };
        case 'NAVIGATE': {
          if (enabled.length === 0) return state;
          const idx = enabled.findIndex((i) => i.id === snap.activeId);
          const nextIdx =
            event.direction === 'next'
              ? idx >= 0
                ? (idx + 1) % enabled.length
                : 0
              : idx >= 0
                ? (idx - 1 + enabled.length) % enabled.length
                : enabled.length - 1;
          return { ...state, activeId: enabled[nextIdx]!.id };
        }
        case 'EXECUTE': {
          const targetId = event.id ?? snap.activeId;
          const item = snap.filteredItems.find((i) => i.id === targetId && !i.disabled);
          if (!item) return state;
          effects.defer(() => {
            props.onSelect?.(item);
            props.onOpenChange?.(false);
          });
          return props.open !== undefined
            ? { ...state, query: '' }
            : { ...state, open: false, query: '' };
        }
        default:
          return state;
      }
    },
  });
}
