import { createStoreMachine, type Machine } from '../kernel.js';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsActivationMode = 'automatic' | 'manual';

export interface TabItemSpec {
  /** Unique value of the tab. */
  value: string;
  /** Skipped by the keyboard and not selectable. */
  disabled?: boolean;
}

export interface TabsProps {
  /** Controlled selected tab. */
  value?: string;
  /** Initially selected tab. Defaults to the first enabled one. */
  defaultValue?: string;
  items?: TabItemSpec[];
  /** Row or column of tabs. Touch platforms always show a row. */
  orientation?: TabsOrientation;
  /** `manual` waits for Enter or Space instead of selecting on arrow keys. A press always selects. */
  activationMode?: TabsActivationMode;
  /** Arrow keys wrap around at the ends, on platforms that handle them. On by default. */
  loop?: boolean;
  /** Called with the value of the selected tab. */
  onValueChange?: (value: string) => void;
}

interface TabsInternalState {
  value: string | null;
  focusedValue: string | null;
}

export interface TabsSnapshot {
  value: string | null;
  focusedValue: string | null;
  orientation: TabsOrientation;
  activationMode: TabsActivationMode;
}

export type TabsEvent =
  | { type: 'SELECT'; value: string }
  | { type: 'FOCUS'; value: string }
  | { type: 'BLUR' }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' };

export type TabsMachine = Machine<TabsSnapshot, TabsEvent, TabsProps>;

function findFirstEnabled(items: TabItemSpec[] | undefined): string | null {
  if (!items) return null;
  const hit = items.find((item) => !item.disabled);
  return hit ? hit.value : null;
}

function isDisabled(items: TabItemSpec[] | undefined, value: string): boolean {
  if (!items) return false;
  return items.some((item) => item.value === value && item.disabled);
}

/**
 * Pure Behavior Contract `@monok/tabs@1`.
 */
export function createTabsMachine(initialProps: TabsProps = {}): TabsMachine {
  const initialValue =
    initialProps.value ??
    initialProps.defaultValue ??
    findFirstEnabled(initialProps.items);

  const project = (internal: TabsInternalState, props: TabsProps): TabsSnapshot => {
    const value = props.value !== undefined ? props.value : internal.value;
    return {
      value,
      focusedValue: internal.focusedValue,
      orientation: props.orientation ?? 'horizontal',
      activationMode: props.activationMode ?? 'automatic',
    };
  };

  return createStoreMachine<TabsInternalState, TabsEvent, TabsProps, TabsSnapshot>({
    initialProps,
    initialState: {
      value: initialValue,
      focusedValue: null,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const value = next.value !== undefined ? next.value : state.value;
      if (value === state.value) return state;
      return { ...state, value };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const items = props.items ?? [];
      const enabledItems = items.filter((item) => !item.disabled);
      const activationMode = props.activationMode ?? 'automatic';
      const loop = props.loop ?? true;

      switch (event.type) {
        case 'SELECT': {
          if (isDisabled(items, event.value)) return state;
          if (event.value === snap.value) return state;
          effects.defer(() => props.onValueChange?.(event.value));
          if (props.value !== undefined) {
            return { ...state, focusedValue: event.value };
          }
          return { value: event.value, focusedValue: event.value };
        }
        case 'FOCUS': {
          if (isDisabled(items, event.value)) return state;
          if (activationMode === 'automatic' && event.value !== snap.value) {
            effects.defer(() => props.onValueChange?.(event.value));
            if (props.value !== undefined) {
              return { ...state, focusedValue: event.value };
            }
            return { value: event.value, focusedValue: event.value };
          }
          return state.focusedValue === event.value
            ? state
            : { ...state, focusedValue: event.value };
        }
        case 'BLUR':
          return state.focusedValue === null ? state : { ...state, focusedValue: null };
        case 'NAVIGATE': {
          if (enabledItems.length === 0) return state;
          const anchor = state.focusedValue ?? snap.value;
          const idx = enabledItems.findIndex((item) => item.value === anchor);
          let targetIdx = 0;

          if (event.direction === 'first') {
            targetIdx = 0;
          } else if (event.direction === 'last') {
            targetIdx = enabledItems.length - 1;
          } else if (event.direction === 'next') {
            if (idx < 0) targetIdx = 0;
            else if (idx + 1 < enabledItems.length) targetIdx = idx + 1;
            else targetIdx = loop ? 0 : idx;
          } else {
            if (idx < 0) targetIdx = enabledItems.length - 1;
            else if (idx - 1 >= 0) targetIdx = idx - 1;
            else targetIdx = loop ? enabledItems.length - 1 : idx;
          }

          const target = enabledItems[targetIdx];
          if (!target) return state;

          if (activationMode === 'automatic' && target.value !== snap.value) {
            effects.defer(() => props.onValueChange?.(target.value));
            if (props.value !== undefined) {
              return { ...state, focusedValue: target.value };
            }
            return { value: target.value, focusedValue: target.value };
          }
          return { ...state, focusedValue: target.value };
        }
        default:
          return state;
      }
    },
  });
}
