import { createStoreMachine, type Machine } from '../kernel.js';
import type { TextDirection } from './i18n.js';

export type ToolbarOrientation = 'horizontal' | 'vertical';
export type ToolbarToggleMode = 'none' | 'single' | 'multiple';

export interface ToolbarItemSpec {
  id: string;
  disabled?: boolean;
}

export interface ToolbarProps {
  items: readonly ToolbarItemSpec[];
  orientation?: ToolbarOrientation;
  direction?: TextDirection;
  loop?: boolean;
  toggleMode?: ToolbarToggleMode;
  defaultPressedIds?: readonly string[];
  onPressedChange?: (pressedIds: string[]) => void;
  onFocusChange?: (focusedId: string | null) => void;
}

export interface ToolbarItemSnapshot {
  id: string;
  disabled: boolean;
  focused: boolean;
  pressed: boolean;
  tabIndex: 0 | -1;
}

export interface ToolbarSnapshot {
  orientation: ToolbarOrientation;
  direction: TextDirection;
  focusedId: string | null;
  pressedIds: string[];
  items: ToolbarItemSnapshot[];
}

export type ToolbarEvent =
  | { type: 'FOCUS'; id: string }
  | { type: 'KEY'; key: string }
  | { type: 'TOGGLE'; id: string }
  | { type: 'CLEAR_PRESSED' };

export type ToolbarMachine = Machine<ToolbarSnapshot, ToolbarEvent, ToolbarProps>;

interface ToolbarInternalState {
  focusedId: string | null;
  pressedIds: string[];
  cachedKey: string;
  cachedItems: ToolbarItemSnapshot[];
  cachedPressed: string[];
}

function getEnabledIds(items: readonly ToolbarItemSpec[]): string[] {
  return items.filter((item) => !item.disabled).map((item) => item.id);
}

function resolveFocusedId(current: string | null, items: readonly ToolbarItemSpec[]): string | null {
  const enabled = getEnabledIds(items);
  if (enabled.length === 0) return null;
  if (current !== null && enabled.includes(current)) return current;
  return enabled[0] ?? null;
}

function stepEnabled(
  enabled: readonly string[],
  currentId: string | null,
  delta: -1 | 1,
  loop: boolean
): string | null {
  if (enabled.length === 0) return null;
  const idx = currentId === null ? 0 : Math.max(0, enabled.indexOf(currentId));
  let nextIdx = idx + delta;
  if (loop) {
    nextIdx = (nextIdx + enabled.length) % enabled.length;
  } else {
    nextIdx = Math.max(0, Math.min(enabled.length - 1, nextIdx));
  }
  return enabled[nextIdx] ?? null;
}

/**
 * Pure zero-DOM WAI-ARIA APG Toolbar & ToggleGroup state machine.
 * Enforces single-tab-stop roving tabindex, disabled-item skipping,
 * and RTL-aware horizontal arrow key mirroring.
 */
export function createToolbarMachine(initialProps: ToolbarProps): ToolbarMachine {
  const project = (state: ToolbarInternalState, props: ToolbarProps): ToolbarSnapshot => {
    const orientation: ToolbarOrientation = props.orientation ?? 'horizontal';
    const direction: TextDirection = props.direction ?? 'ltr';
    const focusedId = resolveFocusedId(state.focusedId, props.items);
    const validIds = new Set(props.items.map((i) => i.id));
    const sig = JSON.stringify({
      items: props.items.map((i) => [i.id, Boolean(i.disabled)]),
      focusedId,
      pressed: state.pressedIds,
    });
    if (state.cachedKey !== sig) {
      state.cachedKey = sig;
      const pressed = state.pressedIds.filter((id) => validIds.has(id));
      const pressedSet = new Set(pressed);
      state.cachedPressed = pressed;
      state.cachedItems = props.items.map((item) => {
        const isFocused = !item.disabled && item.id === focusedId;
        return {
          id: item.id,
          disabled: Boolean(item.disabled),
          focused: isFocused,
          pressed: pressedSet.has(item.id),
          tabIndex: isFocused ? 0 : -1,
        };
      });
    }
    return {
      orientation,
      direction,
      focusedId,
      pressedIds: state.cachedPressed,
      items: state.cachedItems,
    };
  };

  return createStoreMachine<
    ToolbarInternalState,
    ToolbarEvent,
    ToolbarProps,
    ToolbarSnapshot
  >({
    initialProps,
    initialState: {
      focusedId: resolveFocusedId(null, initialProps.items),
      pressedIds: initialProps.defaultPressedIds ? [...new Set(initialProps.defaultPressedIds)] : [],
      cachedKey: '',
      cachedItems: [],
      cachedPressed: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const enabled = getEnabledIds(props.items);
      const orientation: ToolbarOrientation = props.orientation ?? 'horizontal';
      const direction: TextDirection = props.direction ?? 'ltr';
      const loop = props.loop ?? true;
      const toggleMode: ToolbarToggleMode = props.toggleMode ?? 'none';

      if (event.type === 'FOCUS') {
        if (!enabled.includes(event.id) || state.focusedId === event.id) return state;
        effects.defer(() => props.onFocusChange?.(event.id));
        return { ...state, focusedId: event.id, cachedKey: '' };
      }

      if (event.type === 'CLEAR_PRESSED') {
        if (state.pressedIds.length === 0) return state;
        effects.defer(() => props.onPressedChange?.([]));
        return { ...state, pressedIds: [], cachedKey: '' };
      }

      if (event.type === 'TOGGLE') {
        if (toggleMode === 'none' || !enabled.includes(event.id)) return state;
        let nextPressed: string[];
        if (toggleMode === 'single') {
          nextPressed = state.pressedIds.includes(event.id) ? [] : [event.id];
        } else {
          nextPressed = state.pressedIds.includes(event.id)
            ? state.pressedIds.filter((id) => id !== event.id)
            : [...state.pressedIds, event.id];
        }
        effects.defer(() => props.onPressedChange?.(nextPressed));
        return { ...state, focusedId: event.id, pressedIds: nextPressed, cachedKey: '' };
      }

      if (event.type === 'KEY') {
        const current = resolveFocusedId(state.focusedId, props.items);
        let nextId: string | null = null;

        if (event.key === 'Home') {
          nextId = enabled[0] ?? null;
        } else if (event.key === 'End') {
          nextId = enabled[enabled.length - 1] ?? null;
        } else if (orientation === 'horizontal') {
          if (event.key === 'ArrowRight') {
            nextId = stepEnabled(enabled, current, direction === 'rtl' ? -1 : 1, loop);
          } else if (event.key === 'ArrowLeft') {
            nextId = stepEnabled(enabled, current, direction === 'rtl' ? 1 : -1, loop);
          }
        } else {
          if (event.key === 'ArrowDown') {
            nextId = stepEnabled(enabled, current, 1, loop);
          } else if (event.key === 'ArrowUp') {
            nextId = stepEnabled(enabled, current, -1, loop);
          }
        }

        if (nextId === null || nextId === current) return state;
        effects.defer(() => props.onFocusChange?.(nextId));
        return { ...state, focusedId: nextId, cachedKey: '' };
      }

      return state;
    },
  });
}
