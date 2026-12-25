export type MpRangeThumb = 'start' | 'end';
export type MpRangeDirection = 'ltr' | 'rtl';

export interface MpRangeSliderOptions {
  defaultValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  minDistance?: number;
  direction?: MpRangeDirection;
  disabled?: boolean;
  onValueChange?: (value: [number, number]) => void;
}

export interface MpRangeSliderSnapshot {
  start: number;
  end: number;
  min: number;
  max: number;
  step: number;
  minDistance: number;
  startRatio: number;
  endRatio: number;
  activeThumb: MpRangeThumb;
  direction: MpRangeDirection;
  disabled: boolean;
}

export interface MpRangeSliderModel {
  getSnapshot(): MpRangeSliderSnapshot;
  subscribe(listener: (snapshot: MpRangeSliderSnapshot) => void): () => void;
  focusThumb(thumb: MpRangeThumb): boolean;
  setThumb(thumb: MpRangeThumb, value: number): boolean;
  step(delta: number, thumb?: MpRangeThumb): boolean;
  handleKey(key: string, thumb?: MpRangeThumb): boolean;
  setDirection(direction: MpRangeDirection): boolean;
  setDisabled(disabled: boolean): boolean;
}

function getBounds(
  rawMinInput: number | undefined,
  rawMaxInput: number | undefined,
  rawStepInput: number | undefined,
  rawGapInput: number | undefined
) {
  const rawMin = rawMinInput !== undefined && Number.isFinite(rawMinInput) ? rawMinInput : 0;
  const rawMax = rawMaxInput !== undefined && Number.isFinite(rawMaxInput) ? rawMaxInput : 100;
  const min = Math.min(rawMin, rawMax);
  const max = Math.max(rawMin, rawMax);
  const step =
    rawStepInput !== undefined && Number.isFinite(rawStepInput) && rawStepInput > 0
      ? rawStepInput
      : 1;
  const rawGap =
    rawGapInput !== undefined && Number.isFinite(rawGapInput) ? rawGapInput : 0;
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
  bounds: { min: number; max: number; step: number; minDistance: number },
  priority: MpRangeThumb
): [number, number] {
  const { min, max, step, minDistance } = bounds;
  let s = snap(rawStart, min, max, step);
  let e = snap(rawEnd, min, max, step);

  if (priority === 'start') {
    s = Math.min(s, e - minDistance);
    s = snap(s, min, max, step);
    if (s > e - minDistance) {
      s = Math.max(min, Number((e - minDistance).toFixed(6)));
    }
  } else {
    e = Math.max(e, s + minDistance);
    e = snap(e, min, max, step);
    if (e < s + minDistance) {
      e = Math.min(max, Number((s + minDistance).toFixed(6)));
    }
  }

  return [s, e];
}

/**
 * Pure zero-DOM ES2022 dual-thumb RangeSlider model safe for uni-app and
 * WeChat Mini-Program runtimes. Enforces `minDistance`, non-crossing clamping,
 * RTL-mirrored ArrowLeft/ArrowRight, PageUp/PageDown, Home/End, and finite guards.
 */
export function createMpRangeSliderModel(
  options: MpRangeSliderOptions = {}
): MpRangeSliderModel {
  const bounds = getBounds(options.min, options.max, options.step, options.minDistance);
  const rawInit = options.defaultValue ?? [bounds.min, bounds.max];
  let [start, end] = clampPair(rawInit[0], rawInit[1], bounds, 'start');
  let activeThumb: MpRangeThumb = 'start';
  let direction: MpRangeDirection = options.direction === 'rtl' ? 'rtl' : 'ltr';
  let disabled = Boolean(options.disabled);
  const listeners = new Set<(snapshot: MpRangeSliderSnapshot) => void>();

  const getSnapshot = (): MpRangeSliderSnapshot => {
    const span = bounds.max - bounds.min;
    return {
      start,
      end,
      min: bounds.min,
      max: bounds.max,
      step: bounds.step,
      minDistance: bounds.minDistance,
      startRatio: span > 0 ? (start - bounds.min) / span : 0,
      endRatio: span > 0 ? (end - bounds.min) / span : 1,
      activeThumb,
      direction,
      disabled,
    };
  };

  const emit = (): void => {
    const snapValue = getSnapshot();
    for (const listener of listeners) {
      listener(snapValue);
    }
  };

  const applyThumb = (thumb: MpRangeThumb, rawVal: number): boolean => {
    if (disabled || !Number.isFinite(rawVal)) return false;
    const [ns, ne] =
      thumb === 'start'
        ? clampPair(rawVal, end, bounds, 'start')
        : clampPair(start, rawVal, bounds, 'end');
    const changed = ns !== start || ne !== end;
    start = ns;
    end = ne;
    activeThumb = thumb;
    if (changed) {
      options.onValueChange?.([ns, ne]);
      emit();
    }
    return changed;
  };

  const focusThumb = (thumb: MpRangeThumb): boolean => {
    if (disabled) return false;
    if (activeThumb === thumb) return false;
    activeThumb = thumb;
    emit();
    return true;
  };

  const setThumb = (thumb: MpRangeThumb, value: number): boolean => applyThumb(thumb, value);

  const step = (delta: number, thumb?: MpRangeThumb): boolean => {
    if (disabled || !Number.isFinite(delta)) return false;
    const targetThumb = thumb ?? activeThumb;
    const current = targetThumb === 'start' ? start : end;
    return applyThumb(targetThumb, current + delta);
  };

  const handleKey = (key: string, thumb?: MpRangeThumb): boolean => {
    if (disabled) return false;
    const targetThumb = thumb ?? activeThumb;
    const current = targetThumb === 'start' ? start : end;
    const rtlMul = direction === 'rtl' ? -1 : 1;

    if (key === 'ArrowRight') {
      applyThumb(targetThumb, current + bounds.step * rtlMul);
      return true;
    }
    if (key === 'ArrowLeft') {
      applyThumb(targetThumb, current - bounds.step * rtlMul);
      return true;
    }
    if (key === 'ArrowUp') {
      applyThumb(targetThumb, current + bounds.step);
      return true;
    }
    if (key === 'ArrowDown') {
      applyThumb(targetThumb, current - bounds.step);
      return true;
    }
    if (key === 'PageUp') {
      applyThumb(targetThumb, current + bounds.step * 10);
      return true;
    }
    if (key === 'PageDown') {
      applyThumb(targetThumb, current - bounds.step * 10);
      return true;
    }
    if (key === 'Home') {
      applyThumb(targetThumb, targetThumb === 'start' ? bounds.min : start + bounds.minDistance);
      return true;
    }
    if (key === 'End') {
      applyThumb(targetThumb, targetThumb === 'start' ? end - bounds.minDistance : bounds.max);
      return true;
    }
    return false;
  };

  const setDirection = (next: MpRangeDirection): boolean => {
    const normalized: MpRangeDirection = next === 'rtl' ? 'rtl' : 'ltr';
    if (normalized === direction) return false;
    direction = normalized;
    emit();
    return true;
  };

  const setDisabled = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit();
    return true;
  };

  const subscribe = (listener: (snapshot: MpRangeSliderSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    focusThumb,
    setThumb,
    step,
    handleKey,
    setDirection,
    setDisabled,
  };
}
