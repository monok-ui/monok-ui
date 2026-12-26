import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 2D ColorArea interaction contract inspired by `@zag-js/color-picker`.
 * Normalized `x, y ∈ [0, 1]` with `Number.isFinite` clamping, RTL horizontal arrow mirroring,
 * and discrete fine (`0.01`) / coarse (`0.1`) stepping.
 */

export interface ColorAreaPoint {
  readonly x: number;
  readonly y: number;
}

export interface ColorAreaProps {
  defaultValue?: ColorAreaPoint;
  step?: number;
  coarseStep?: number;
  dir?: 'ltr' | 'rtl';
  disabled?: boolean;
  onChange?: (point: ColorAreaPoint) => void;
}

export interface ColorAreaSnapshot {
  x: number;
  y: number;
  dir: 'ltr' | 'rtl';
  disabled: boolean;
  isDragging: boolean;
}

export type ColorAreaEvent =
  | { type: 'SET'; x: number; y: number }
  | { type: 'MOVE'; dxSteps: number; dySteps: number; coarse?: boolean }
  | { type: 'KEY'; key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End'; shiftKey?: boolean }
  | { type: 'DRAG_START' }
  | { type: 'DRAG_END' };

export type ColorAreaMachine = Machine<ColorAreaSnapshot, ColorAreaEvent, ColorAreaProps>;

interface ColorAreaInternalState {
  x: number;
  y: number;
  isDragging: boolean;
}

function clampUnit(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return fallback;
  const clamped = Math.min(1, Math.max(0, raw));
  return Math.round(clamped * 1000) / 1000;
}

function clampStep(raw: number | undefined, fallback: number): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.min(0.5, raw);
}

export function createColorAreaMachine(
  initialProps: ColorAreaProps = {}
): ColorAreaMachine {
  return createStoreMachine<
    ColorAreaInternalState,
    ColorAreaEvent,
    ColorAreaProps,
    ColorAreaSnapshot
  >({
    initialProps,
    initialState: {
      x: clampUnit(initialProps.defaultValue?.x, 0.5),
      y: clampUnit(initialProps.defaultValue?.y, 0.5),
      isDragging: false,
    },
    projectSnapshot(state, props) {
      return {
        x: state.x,
        y: state.y,
        dir: props.dir ?? 'ltr',
        disabled: Boolean(props.disabled),
        isDragging: state.isDragging,
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled && event.type !== 'DRAG_END') return state;
      const fine = clampStep(props.step, 0.01);
      const coarse = clampStep(props.coarseStep, 0.1);
      const isRtl = props.dir === 'rtl';

      const applyPoint = (nextX: number, nextY: number): ColorAreaInternalState => {
        const x = clampUnit(nextX, state.x);
        const y = clampUnit(nextY, state.y);
        if (x === state.x && y === state.y) return state;
        effects.defer(() => props.onChange?.({ x, y }));
        return { ...state, x, y };
      };

      switch (event.type) {
        case 'SET':
          if (!Number.isFinite(event.x) || !Number.isFinite(event.y)) return state;
          return applyPoint(event.x, event.y);
        case 'MOVE': {
          if (!Number.isFinite(event.dxSteps) || !Number.isFinite(event.dySteps)) return state;
          const delta = event.coarse ? coarse : fine;
          return applyPoint(state.x + event.dxSteps * delta, state.y + event.dySteps * delta);
        }
        case 'KEY': {
          const delta = event.shiftKey ? coarse : fine;
          switch (event.key) {
            case 'ArrowLeft':
              return applyPoint(state.x + (isRtl ? delta : -delta), state.y);
            case 'ArrowRight':
              return applyPoint(state.x + (isRtl ? -delta : delta), state.y);
            case 'ArrowUp':
              return applyPoint(state.x, state.y + delta);
            case 'ArrowDown':
              return applyPoint(state.x, state.y - delta);
            case 'Home':
              return applyPoint(0, state.y);
            case 'End':
              return applyPoint(1, state.y);
          }
        }
        case 'DRAG_START':
          return state.isDragging ? state : { ...state, isDragging: true };
        case 'DRAG_END':
          return !state.isDragging ? state : { ...state, isDragging: false };
      }
    },
  });
}
