import { createStoreMachine, type Machine } from '../kernel.js';

export interface ContextMenuItemSpec {
  id: string;
  label: string;
  disabled?: boolean;
  destructive?: boolean;
  shortcut?: string;
}

/**
 * Pure zero-DOM Behavior Contract `@monok/context-menu@1` (Base UI 1.0 inspired).
 * Stores `(anchorX, anchorY)` pointer coordinates + keyboard highlight traversal.
 */
export interface ContextMenuProps {
  items: ContextMenuItemSpec[];
  disabled?: boolean;
  onSelect?: (item: ContextMenuItemSpec) => void;
  onOpenChange?: (open: boolean) => void;
}

interface ContextMenuInternalState {
  open: boolean;
  anchorX: number;
  anchorY: number;
  highlightedId: string | null;
}

export interface ContextMenuSnapshot {
  open: boolean;
  anchorX: number;
  anchorY: number;
  highlightedId: string | null;
  disabled: boolean;
}

export type ContextMenuEvent =
  | { type: 'OPEN_AT'; x: number; y: number }
  | { type: 'CLOSE' }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' }
  | { type: 'HIGHLIGHT'; id: string }
  | { type: 'SELECT'; id?: string };

export type ContextMenuMachine = Machine<ContextMenuSnapshot, ContextMenuEvent, ContextMenuProps>;

export function createContextMenuMachine(initialProps: ContextMenuProps): ContextMenuMachine {
  const project = (
    internal: ContextMenuInternalState,
    props: ContextMenuProps
  ): ContextMenuSnapshot => ({
    open: internal.open,
    anchorX: internal.anchorX,
    anchorY: internal.anchorY,
    highlightedId: internal.highlightedId,
    disabled: Boolean(props.disabled),
  });

  return createStoreMachine<
    ContextMenuInternalState,
    ContextMenuEvent,
    ContextMenuProps,
    ContextMenuSnapshot
  >({
    initialProps,
    initialState: {
      open: false,
      anchorX: 0,
      anchorY: 0,
      highlightedId: null,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled && event.type === 'OPEN_AT') return state;
      const enabled = props.items.filter((i) => !i.disabled);

      switch (event.type) {
        case 'OPEN_AT': {
          const firstId = enabled[0]?.id ?? null;
          if (!state.open) effects.defer(() => props.onOpenChange?.(true));
          return {
            open: true,
            anchorX: Math.max(0, Math.round(event.x)),
            anchorY: Math.max(0, Math.round(event.y)),
            highlightedId: firstId,
          };
        }
        case 'CLOSE': {
          if (!state.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return { ...state, open: false, highlightedId: null };
        }
        case 'HIGHLIGHT': {
          if (!enabled.some((i) => i.id === event.id)) return state;
          return state.highlightedId === event.id
            ? state
            : { ...state, highlightedId: event.id };
        }
        case 'NAVIGATE': {
          if (!state.open || enabled.length === 0) return state;
          const idx = enabled.findIndex((i) => i.id === state.highlightedId);
          let nextIdx = 0;
          if (event.direction === 'first') nextIdx = 0;
          else if (event.direction === 'last') nextIdx = enabled.length - 1;
          else if (event.direction === 'next') nextIdx = idx < 0 ? 0 : (idx + 1) % enabled.length;
          else nextIdx = idx < 0 ? enabled.length - 1 : (idx - 1 + enabled.length) % enabled.length;
          return { ...state, highlightedId: enabled[nextIdx]!.id };
        }
        case 'SELECT': {
          const targetId = event.id ?? state.highlightedId;
          const hit = enabled.find((i) => i.id === targetId);
          if (!hit) return state;
          effects.defer(() => props.onSelect?.(hit));
          effects.defer(() => props.onOpenChange?.(false));
          return { ...state, open: false, highlightedId: null };
        }
        default:
          return state;
      }
    },
  });
}
