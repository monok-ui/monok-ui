import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 SegmentGroup (WAI-ARIA radiogroup) FSM inspired by Ark UI / Chakra v3 SegmentGroup.
 * Supports horizontal/vertical orientation, RTL-mirrored horizontal arrows, Home/End, and disabled skipping.
 */

export interface SegmentGroupItem {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SegmentGroupProps {
  items: readonly SegmentGroupItem[];
  defaultValue?: string;
  orientation?: 'horizontal' | 'vertical';
  dir?: 'ltr' | 'rtl';
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}

export interface SegmentGroupSnapshot {
  items: readonly SegmentGroupItem[];
  value: string | null;
  activeIndex: number;
  orientation: 'horizontal' | 'vertical';
  dir: 'ltr' | 'rtl';
  disabled: boolean;
}

export type SegmentGroupEvent =
  | { type: 'SELECT'; value: string }
  | { type: 'KEY'; key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End' };

export type SegmentGroupMachine = Machine<
  SegmentGroupSnapshot,
  SegmentGroupEvent,
  SegmentGroupProps
>;

interface SegmentGroupInternalState {
  value: string | null;
}

export function createSegmentGroupMachine(
  initialProps: SegmentGroupProps
): SegmentGroupMachine {
  const firstEnabled = initialProps.items.find((i) => !i.disabled)?.value ?? null;
  const preferred =
    initialProps.defaultValue &&
    initialProps.items.some((i) => i.value === initialProps.defaultValue && !i.disabled)
      ? initialProps.defaultValue
      : firstEnabled;

  return createStoreMachine<
    SegmentGroupInternalState,
    SegmentGroupEvent,
    SegmentGroupProps,
    SegmentGroupSnapshot
  >({
    initialProps,
    initialState: { value: preferred },
    projectSnapshot(state, props) {
      return {
        items: props.items,
        value: state.value,
        activeIndex: state.value ? props.items.findIndex((i) => i.value === state.value) : -1,
        orientation: props.orientation ?? 'horizontal',
        dir: props.dir ?? 'ltr',
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const enabled = props.items.filter((i) => !i.disabled);
      if (enabled.length === 0) return state;

      const select = (nextVal: string): SegmentGroupInternalState => {
        if (nextVal === state.value) return state;
        effects.defer(() => props.onValueChange?.(nextVal));
        return { value: nextVal };
      };

      switch (event.type) {
        case 'SELECT': {
          const found = enabled.find((i) => i.value === event.value);
          return found ? select(found.value) : state;
        }
        case 'KEY': {
          const orientation = props.orientation ?? 'horizontal';
          const isRtl = props.dir === 'rtl';
          const currentIdx = Math.max(0, enabled.findIndex((i) => i.value === state.value));

          if (event.key === 'Home') return select(enabled[0]!.value);
          if (event.key === 'End') return select(enabled[enabled.length - 1]!.value);

          let delta = 0;
          if (orientation === 'horizontal') {
            if (event.key === 'ArrowRight') delta = isRtl ? -1 : 1;
            else if (event.key === 'ArrowLeft') delta = isRtl ? 1 : -1;
          } else {
            if (event.key === 'ArrowDown') delta = 1;
            else if (event.key === 'ArrowUp') delta = -1;
          }
          if (delta === 0) return state;
          const nextIdx = (currentIdx + delta + enabled.length) % enabled.length;
          return select(enabled[nextIdx]!.value);
        }
      }
    },
  });
}
