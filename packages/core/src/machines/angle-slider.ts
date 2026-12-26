import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 AngleSlider state machine benchmarked against Ark UI `AngleSlider` (Zag.js).
 * Uses canonical `createStoreMachine` for React 18/19 StrictMode revival & `useSyncExternalStore`.
 */

export interface AngleSliderProps {
  defaultValue?: number;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  wrap?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
}

export interface AngleSliderSnapshot {
  value: number;
  min: number;
  max: number;
  step: number;
  largeStep: number;
  wrap: boolean;
  disabled: boolean;
  readOnly: boolean;
  angleCss: string;
}

export type AngleSliderEvent =
  | { type: 'SET_VALUE'; value: number }
  | { type: 'SET_FROM_POINTER'; dx: number; dy: number }
  | { type: 'INCREMENT'; shiftKey?: boolean; large?: boolean }
  | { type: 'DECREMENT'; shiftKey?: boolean; large?: boolean }
  | { type: 'KEY_DOWN'; key: string; shiftKey?: boolean }
  | { type: 'HOME' }
  | { type: 'END' };

export type AngleSliderMachine = Machine<
  AngleSliderSnapshot,
  AngleSliderEvent,
  AngleSliderProps
>;

interface AngleSliderInternalState {
  value: number;
}

export function normalizeAngle(value: number, min = 0, max = 360, wrap = true): number {
  if (!Number.isFinite(value)) return min;
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return min;
  if (wrap) {
    const mod = ((value - min) % span + span) % span;
    return min + mod;
  }
  return Math.min(max, Math.max(min, value));
}

function snapToStep(value: number, min: number, step: number): number {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const snapped = Math.round((value - min) / safeStep) * safeStep + min;
  return Number(snapped.toFixed(6));
}

/**
 * Converts pointer delta `(dx, dy)` relative to dial center into clockwise degrees where
 * 12 o'clock `(0, -1)` is `0°` and 3 o'clock `(1, 0)` is `90°`.
 */
export function pointerAngleFromCenter(dx: number, dy: number): number | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  if (dx === 0 && dy === 0) return null;
  const rad = Math.atan2(dx, -dy);
  const deg = (rad * 180) / Math.PI;
  return normalizeAngle(deg, 0, 360, true);
}

function sanitizeConfig(props: AngleSliderProps) {
  const rawMin = props.min !== undefined && Number.isFinite(props.min) ? props.min : 0;
  const rawMax = props.max !== undefined && Number.isFinite(props.max) ? props.max : 360;
  const min = rawMax > rawMin ? rawMin : 0;
  const max = rawMax > rawMin ? rawMax : 360;
  const step = props.step !== undefined && Number.isFinite(props.step) && props.step > 0 ? props.step : 1;
  const largeStep =
    props.largeStep !== undefined && Number.isFinite(props.largeStep) && props.largeStep > 0
      ? props.largeStep
      : 45;
  const wrap = props.wrap ?? true;
  return { min, max, step, largeStep, wrap };
}

function resolveAngle(raw: number, props: AngleSliderProps): number {
  const cfg = sanitizeConfig(props);
  return normalizeAngle(snapToStep(raw, cfg.min, cfg.step), cfg.min, cfg.max, cfg.wrap);
}

export function createAngleSliderMachine(
  initialProps: AngleSliderProps = {}
): AngleSliderMachine {
  const initCfg = sanitizeConfig(initialProps);
  const initialVal = resolveAngle(
    initialProps.value ?? initialProps.defaultValue ?? initCfg.min,
    initialProps
  );

  return createStoreMachine<
    AngleSliderInternalState,
    AngleSliderEvent,
    AngleSliderProps,
    AngleSliderSnapshot
  >({
    initialProps,
    initialState: { value: initialVal },
    projectSnapshot(state, props) {
      const cfg = sanitizeConfig(props);
      const activeRaw =
        props.value !== undefined && Number.isFinite(props.value) ? props.value : state.value;
      const value = resolveAngle(activeRaw, props);
      return {
        value,
        min: cfg.min,
        max: cfg.max,
        step: cfg.step,
        largeStep: cfg.largeStep,
        wrap: cfg.wrap,
        disabled: Boolean(props.disabled),
        readOnly: Boolean(props.readOnly),
        angleCss: `${value}deg`,
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled || props.readOnly) return state;
      const cfg = sanitizeConfig(props);
      const current = resolveAngle(
        props.value !== undefined && Number.isFinite(props.value) ? props.value : state.value,
        props
      );

      const commit = (rawNext: number): AngleSliderInternalState => {
        if (!Number.isFinite(rawNext)) return state;
        const next = resolveAngle(rawNext, props);
        if (next === current) return state;
        effects.defer(() => props.onValueChange?.(next));
        if (props.value !== undefined) return state;
        return { value: next };
      };

      switch (event.type) {
        case 'SET_VALUE':
          return commit(event.value);
        case 'SET_FROM_POINTER': {
          const deg = pointerAngleFromCenter(event.dx, event.dy);
          if (deg === null) return state;
          return commit(cfg.min + (deg / 360) * (cfg.max - cfg.min));
        }
        case 'INCREMENT': {
          const delta = event.large ? cfg.largeStep : event.shiftKey ? cfg.step * 10 : cfg.step;
          return commit(current + delta);
        }
        case 'DECREMENT': {
          const delta = event.large ? cfg.largeStep : event.shiftKey ? cfg.step * 10 : cfg.step;
          return commit(current - delta);
        }
        case 'HOME':
          return commit(cfg.min);
        case 'END':
          return commit(cfg.wrap ? cfg.max - cfg.step : cfg.max);
        case 'KEY_DOWN': {
          switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp': {
              const d = event.shiftKey ? cfg.step * 10 : cfg.step;
              return commit(current + d);
            }
            case 'ArrowLeft':
            case 'ArrowDown': {
              const d = event.shiftKey ? cfg.step * 10 : cfg.step;
              return commit(current - d);
            }
            case 'PageUp':
              return commit(current + cfg.largeStep);
            case 'PageDown':
              return commit(current - cfg.largeStep);
            case 'Home':
              return commit(cfg.min);
            case 'End':
              return commit(cfg.wrap ? cfg.max - cfg.step : cfg.max);
            default:
              return state;
          }
        }
      }
    },
  });
}
