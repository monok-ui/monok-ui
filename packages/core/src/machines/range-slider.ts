import { createStoreMachine, type Machine } from '../kernel.js';
import type { TextDirection } from './i18n.js';

export type RangeThumb = 'start' | 'end';

export interface RangeSliderProps {
  defaultValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  minDistance?: number;
  direction?: TextDirection;
  disabled?: boolean;
  onValueChange?: (value: [number, number]) => void;
}

export interface RangeSliderSnapshot {
  start: number;
  end: number;
  min: number;
  max: number;
  step: number;
  startRatio: number;
  endRatio: number;
  activeThumb: RangeThumb;
  disabled: boolean;
}

export type RangeSliderEvent =
  | { type: 'FOCUS_THUMB'; thumb: RangeThumb }
  | { type: 'SET_THUMB'; thumb: RangeThumb; value: number }
  | { type: 'STEP'; thumb?: RangeThumb; delta: number }
  | { type: 'KEY'; thumb?: RangeThumb; key: string };

export type RangeSliderMachine = Machine<RangeSliderSnapshot, RangeSliderEvent, RangeSliderProps>;

interface RangeInternalState {
  start: number;
  end: number;
  activeThumb: RangeThumb;
}

function getBounds(props: RangeSliderProps) {
  const rawMin = props.min !== undefined && Number.isFinite(props.min) ? props.min : 0;
  const rawMax = props.max !== undefined && Number.isFinite(props.max) ? props.max : 100;
  const min = Math.min(rawMin, rawMax);
  const max = Math.max(rawMin, rawMax);
  const step = props.step !== undefined && Number.isFinite(props.step) && props.step > 0 ? props.step : 1;
  const rawGap = props.minDistance !== undefined && Number.isFinite(props.minDistance) ? props.minDistance : 0;
  const minDistance = Math.min(max - min, Math.max(0, rawGap));
  return { min, max, step, minDistance };
}

function snap(raw: number, min: number, max: number, step: number): number {
  const safe = Number.isFinite(raw) ? raw : min;
  const clamped = Math.min(max, Math.max(min, safe));
  const stepped = Math.round((clamped - min) / step) * step + min;
  return Number(Math.min(max, Math.max(min, stepped)).toFixed(6));
}

function clampPair(
  rawStart: number,
  rawEnd: number,
  props: RangeSliderProps,
  priority: RangeThumb
): [number, number] {
  const { min, max, step, minDistance } = getBounds(props);
  let s = snap(rawStart, min, max, step);
  let e = snap(rawEnd, min, max, step);
  if (priority === 'start') {
    s = Math.min(s, e - minDistance);
    s = snap(s, min, max, step);
    if (s > e - minDistance) s = Math.max(min, Number((e - minDistance).toFixed(6)));
  } else {
    e = Math.max(e, s + minDistance);
    e = snap(e, min, max, step);
    if (e < s + minDistance) e = Math.min(max, Number((s + minDistance).toFixed(6)));
  }
  return [s, e];
}

/**
 * Pure zero-DOM dual-thumb RangeSlider state machine (Mantine / WAI-ARIA APG Slider).
 * Guarantees non-crossing clamping, `minDistance` gap, RTL arrow mirroring, PageUp/Down, and Home/End.
 */
export function createRangeSliderMachine(initialProps: RangeSliderProps = {}): RangeSliderMachine {
  const { min, max } = getBounds(initialProps);
  const rawInit = initialProps.defaultValue ?? [min, max];
  const [initStart, initEnd] = clampPair(rawInit[0], rawInit[1], initialProps, 'start');

  const project = (state: RangeInternalState, props: RangeSliderProps): RangeSliderSnapshot => {
    const b = getBounds(props);
    const span = b.max - b.min;
    return {
      start: state.start,
      end: state.end,
      min: b.min,
      max: b.max,
      step: b.step,
      startRatio: span > 0 ? (state.start - b.min) / span : 0,
      endRatio: span > 0 ? (state.end - b.min) / span : 1,
      activeThumb: state.activeThumb,
      disabled: Boolean(props.disabled),
    };
  };

  return createStoreMachine<RangeInternalState, RangeSliderEvent, RangeSliderProps, RangeSliderSnapshot>({
    initialProps,
    initialState: { start: initStart, end: initEnd, activeThumb: 'start' },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const b = getBounds(props);
      const dir: TextDirection = props.direction ?? 'ltr';

      const apply = (thumb: RangeThumb, nextVal: number) => {
        const [ns, ne] =
          thumb === 'start'
            ? clampPair(nextVal, state.end, props, 'start')
            : clampPair(state.start, nextVal, props, 'end');
        if (ns !== state.start || ne !== state.end) {
          effects.defer(() => props.onValueChange?.([ns, ne]));
        }
        return { start: ns, end: ne, activeThumb: thumb };
      };

      if (event.type === 'FOCUS_THUMB') {
        return state.activeThumb === event.thumb ? state : { ...state, activeThumb: event.thumb };
      }

      if (event.type === 'SET_THUMB') {
        if (!Number.isFinite(event.value)) return state;
        return apply(event.thumb, event.value);
      }

      if (event.type === 'STEP') {
        if (!Number.isFinite(event.delta)) return state;
        const thumb = event.thumb ?? state.activeThumb;
        const cur = thumb === 'start' ? state.start : state.end;
        return apply(thumb, cur + event.delta);
      }

      if (event.type === 'KEY') {
        const thumb = event.thumb ?? state.activeThumb;
        const cur = thumb === 'start' ? state.start : state.end;
        const rtlMul = dir === 'rtl' ? -1 : 1;
        if (event.key === 'ArrowRight') return apply(thumb, cur + b.step * rtlMul);
        if (event.key === 'ArrowLeft') return apply(thumb, cur - b.step * rtlMul);
        if (event.key === 'ArrowUp') return apply(thumb, cur + b.step);
        if (event.key === 'ArrowDown') return apply(thumb, cur - b.step);
        if (event.key === 'PageUp') return apply(thumb, cur + b.step * 10);
        if (event.key === 'PageDown') return apply(thumb, cur - b.step * 10);
        if (event.key === 'Home') {
          return apply(thumb, thumb === 'start' ? b.min : state.start + b.minDistance);
        }
        if (event.key === 'End') {
          return apply(thumb, thumb === 'start' ? state.end - b.minDistance : b.max);
        }
      }

      return state;
    },
  });
}
