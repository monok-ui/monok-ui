import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ButtonGroup state machine (`@monok/button-group@1`, 139th subpath).
 * Enforces WCAG 2.2 SC 2.5.8 target-size floor (>= 24px), `role="group"` semantics,
 * orientation (`horizontal | vertical`), disabled propagation, and roving focus index.
 */
export type ButtonGroupOrientation = 'horizontal' | 'vertical';

export interface ButtonGroupProps {
  orientation?: ButtonGroupOrientation;
  attached?: boolean;
  disabled?: boolean;
  itemCount?: number;
  minTargetPx?: number;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
}

export interface ButtonGroupState {
  activeIndex: number;
}

export type ButtonGroupEvent =
  | { type: 'FOCUS_ITEM'; index: number }
  | { type: 'MOVE_NEXT'; rtl?: boolean }
  | { type: 'MOVE_PREV'; rtl?: boolean }
  | { type: 'MOVE_FIRST' }
  | { type: 'MOVE_LAST' };

export interface ButtonGroupSnapshot {
  orientation: ButtonGroupOrientation;
  attached: boolean;
  disabled: boolean;
  itemCount: number;
  activeIndex: number;
  minTargetPx: number;
  role: 'group';
}

export type ButtonGroupMachine = Machine<ButtonGroupSnapshot, ButtonGroupEvent, ButtonGroupProps>;

function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor(index)));
}

export function createButtonGroupMachine(initialProps: ButtonGroupProps = {}): ButtonGroupMachine {
  return createStoreMachine<ButtonGroupState, ButtonGroupEvent, ButtonGroupProps, ButtonGroupSnapshot>({
    initialState: { activeIndex: initialProps.activeIndex ?? 0 },
    initialProps,
    reduce(state, event, props, effects) {
      const count = Math.max(0, Math.floor(props.itemCount ?? 0));
      if (props.disabled || count === 0) return state;
      const current = clampIndex(props.activeIndex ?? state.activeIndex, count);
      let next = current;
      if (event.type === 'FOCUS_ITEM') {
        next = clampIndex(event.index, count);
      } else if (event.type === 'MOVE_NEXT') {
        next = (current + 1) % count;
      } else if (event.type === 'MOVE_PREV') {
        next = (current - 1 + count) % count;
      } else if (event.type === 'MOVE_FIRST') {
        next = 0;
      } else if (event.type === 'MOVE_LAST') {
        next = count - 1;
      }
      if (next !== current) {
        effects.defer(() => props.onActiveIndexChange?.(next));
      }
      return props.activeIndex !== undefined ? state : { activeIndex: next };
    },
    projectSnapshot(state, props) {
      const count = Math.max(0, Math.floor(props.itemCount ?? 0));
      const orientation: ButtonGroupOrientation = props.orientation === 'vertical' ? 'vertical' : 'horizontal';
      const rawMin = typeof props.minTargetPx === 'number' && Number.isFinite(props.minTargetPx) ? props.minTargetPx : 32;
      const minTargetPx = Math.max(24, Math.floor(rawMin));
      return {
        orientation,
        attached: props.attached !== false,
        disabled: Boolean(props.disabled),
        itemCount: count,
        activeIndex: clampIndex(props.activeIndex ?? state.activeIndex, count),
        minTargetPx,
        role: 'group',
      };
    },
  });
}
