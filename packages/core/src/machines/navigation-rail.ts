import { createStoreMachine, type Machine } from '../kernel.js';

export type NavigationLayoutMode = 'compact' | 'medium' | 'expanded';

export interface NavigationRailItem {
  id: string;
  label: string;
  badgeCount?: number;
  disabled?: boolean;
}

export interface NavigationRailProps {
  items: readonly NavigationRailItem[];
  defaultActiveId?: string | null;
  /** Viewport width in px used to compute adaptive Material 3 / SwiftUI size class. */
  viewportWidthPx?: number;
  /** Breakpoint for `medium` rail (default `600`). */
  mediumBreakpointPx?: number;
  /** Breakpoint for `expanded` sidebar (default `1024`). */
  expandedBreakpointPx?: number;
  /** Optional explicit user override for rail expansion on `medium`/`expanded`. */
  defaultExpanded?: boolean | null;
  onActiveChange?: (id: string) => void;
  onModeChange?: (mode: NavigationLayoutMode) => void;
}

export interface NavigationRailSnapshot {
  mode: NavigationLayoutMode;
  showLabels: boolean;
  isBottomBar: boolean;
  activeId: string | null;
  focusedId: string | null;
  userExpanded: boolean | null;
}

export type NavigationRailEvent =
  | { type: 'SELECT'; id: string }
  | { type: 'SET_VIEWPORT'; widthPx: number }
  | { type: 'TOGGLE_EXPANDED' }
  | { type: 'SET_EXPANDED'; expanded: boolean | null }
  | { type: 'KEY'; key: string };

export type NavigationRailMachine = Machine<
  NavigationRailSnapshot,
  NavigationRailEvent,
  NavigationRailProps
>;

interface RailInternalState {
  activeId: string | null;
  focusedId: string | null;
  viewportWidthPx: number;
  userExpanded: boolean | null;
}

function safeBreakpoint(raw: number | undefined, fallback: number): number {
  return raw !== undefined && Number.isFinite(raw) ? Math.max(0, raw) : fallback;
}

export function resolveNavigationLayoutMode(
  widthPx: number,
  mediumBreakpointPx = 600,
  expandedBreakpointPx = 1024
): NavigationLayoutMode {
  const safeW = Number.isFinite(widthPx) ? Math.max(0, widthPx) : 1280;
  const med = safeBreakpoint(mediumBreakpointPx, 600);
  const exp = Math.max(med, safeBreakpoint(expandedBreakpointPx, 1024));
  if (safeW < med) return 'compact';
  if (safeW < exp) return 'medium';
  return 'expanded';
}

/**
 * Pure zero-DOM adaptive NavigationRail / NavigationSplitView FSM (Material 3 + SwiftUI).
 * Maps viewport width -> `compact` (bottom bar) / `medium` (rail) / `expanded` (sidebar),
 * preserves explicit user expand/collapse overrides, and supports vertical roving keyboard focus.
 */
export function createNavigationRailMachine(
  initialProps: NavigationRailProps
): NavigationRailMachine {
  const firstEnabled = initialProps.items.find((i) => !i.disabled)?.id ?? null;
  const initialActive = initialProps.defaultActiveId ?? firstEnabled;
  const initialWidth =
    initialProps.viewportWidthPx !== undefined && Number.isFinite(initialProps.viewportWidthPx)
      ? Math.max(0, initialProps.viewportWidthPx)
      : 1280;

  const project = (
    state: RailInternalState,
    props: NavigationRailProps
  ): NavigationRailSnapshot => {
    const rawMode = resolveNavigationLayoutMode(
      state.viewportWidthPx,
      props.mediumBreakpointPx,
      props.expandedBreakpointPx
    );
    const mode: NavigationLayoutMode =
      rawMode === 'compact'
        ? 'compact'
        : state.userExpanded === true
          ? 'expanded'
          : state.userExpanded === false
            ? 'medium'
            : rawMode;
    return {
      mode,
      showLabels: mode !== 'medium',
      isBottomBar: mode === 'compact',
      activeId: state.activeId,
      focusedId: state.focusedId ?? state.activeId,
      userExpanded: state.userExpanded,
    };
  };

  return createStoreMachine<
    RailInternalState,
    NavigationRailEvent,
    NavigationRailProps,
    NavigationRailSnapshot
  >({
    initialProps,
    initialState: {
      activeId: initialActive,
      focusedId: initialActive,
      viewportWidthPx: initialWidth,
      userExpanded: initialProps.defaultExpanded ?? null,
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const prevMode = project(state, props).mode;

      if (event.type === 'SELECT') {
        const hit = props.items.find((i) => i.id === event.id);
        if (!hit || hit.disabled) return state;
        if (hit.id !== state.activeId) {
          effects.defer(() => props.onActiveChange?.(hit.id));
        }
        return { ...state, activeId: hit.id, focusedId: hit.id };
      }

      if (event.type === 'SET_VIEWPORT') {
        if (!Number.isFinite(event.widthPx)) return state;
        const nextWidth = Math.max(0, event.widthPx);
        const nextState = { ...state, viewportWidthPx: nextWidth };
        const nextMode = project(nextState, props).mode;
        if (nextMode !== prevMode) {
          effects.defer(() => props.onModeChange?.(nextMode));
        }
        return nextState;
      }

      if (event.type === 'TOGGLE_EXPANDED') {
        if (prevMode === 'compact') return state;
        const nextExpanded = prevMode !== 'expanded';
        const nextState = { ...state, userExpanded: nextExpanded };
        const nextMode = project(nextState, props).mode;
        if (nextMode !== prevMode) {
          effects.defer(() => props.onModeChange?.(nextMode));
        }
        return nextState;
      }

      if (event.type === 'SET_EXPANDED') {
        const nextState = { ...state, userExpanded: event.expanded };
        const nextMode = project(nextState, props).mode;
        if (nextMode !== prevMode) {
          effects.defer(() => props.onModeChange?.(nextMode));
        }
        return nextState;
      }

      if (event.type === 'KEY') {
        const enabled = props.items.filter((i) => !i.disabled);
        if (enabled.length === 0) return state;
        const anchor = state.focusedId ?? state.activeId ?? enabled[0]!.id;
        const idx = Math.max(0, enabled.findIndex((i) => i.id === anchor));

        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          return { ...state, focusedId: enabled[(idx + 1) % enabled.length]!.id };
        }
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          return { ...state, focusedId: enabled[(idx - 1 + enabled.length) % enabled.length]!.id };
        }
        if (event.key === 'Home') {
          return { ...state, focusedId: enabled[0]!.id };
        }
        if (event.key === 'End') {
          return { ...state, focusedId: enabled[enabled.length - 1]!.id };
        }
        if (event.key === 'Enter' || event.key === ' ') {
          const target = enabled[idx]!.id;
          if (target !== state.activeId) {
            effects.defer(() => props.onActiveChange?.(target));
          }
          return { ...state, activeId: target, focusedId: target };
        }
      }

      return state;
    },
  });
}
