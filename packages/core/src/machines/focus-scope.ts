import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 nested FocusScope stack controller inspired by React Aria `FocusScope`.
 * Ensures only the topmost active modal/drawer traps focus while preserving restore targets.
 */

export interface FocusScopeEntry {
  readonly scopeId: string;
  readonly restoreFocusId: string | null;
  readonly contain: boolean;
}

export interface FocusScopeProps {
  onTopChange?: (topScopeId: string | null) => void;
}

export interface FocusScopeSnapshot {
  stack: readonly FocusScopeEntry[];
  topScopeId: string | null;
  depth: number;
}

export type FocusScopeEvent =
  | { type: 'PUSH'; scopeId: string; restoreFocusId?: string | null; contain?: boolean }
  | { type: 'POP'; scopeId: string }
  | { type: 'CLEAR' };

export type FocusScopeMachine = Machine<
  FocusScopeSnapshot,
  FocusScopeEvent,
  FocusScopeProps
>;

interface FocusScopeInternalState {
  stack: readonly FocusScopeEntry[];
}

export function createFocusScopeMachine(
  initialProps: FocusScopeProps = {}
): FocusScopeMachine {
  return createStoreMachine<
    FocusScopeInternalState,
    FocusScopeEvent,
    FocusScopeProps,
    FocusScopeSnapshot
  >({
    initialProps,
    initialState: { stack: [] },
    projectSnapshot(state) {
      const top = state.stack[state.stack.length - 1];
      return {
        stack: state.stack,
        topScopeId: top?.scopeId ?? null,
        depth: state.stack.length,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'PUSH': {
          if (!event.scopeId.trim()) return state;
          const filtered = state.stack.filter((e) => e.scopeId !== event.scopeId);
          const next: readonly FocusScopeEntry[] = [
            ...filtered,
            {
              scopeId: event.scopeId,
              restoreFocusId: event.restoreFocusId ?? null,
              contain: event.contain ?? true,
            },
          ];
          effects.defer(() => props.onTopChange?.(event.scopeId));
          return { stack: next };
        }
        case 'POP': {
          if (!state.stack.some((e) => e.scopeId === event.scopeId)) return state;
          const next = state.stack.filter((e) => e.scopeId !== event.scopeId);
          const topId = next[next.length - 1]?.scopeId ?? null;
          effects.defer(() => props.onTopChange?.(topId));
          return { stack: next };
        }
        case 'CLEAR': {
          if (state.stack.length === 0) return state;
          effects.defer(() => props.onTopChange?.(null));
          return { stack: [] };
        }
      }
    },
  });
}

export function isTopFocusScope(snapshot: FocusScopeSnapshot, scopeId: string): boolean {
  return snapshot.topScopeId === scopeId;
}
