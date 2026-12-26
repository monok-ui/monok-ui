export interface MpAngleSliderOptions {
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  wrap?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
}

export interface MpAngleSliderSnapshot {
  value: number;
  min: number;
  max: number;
  step: number;
  largeStep: number;
  wrap: boolean;
  disabled: boolean;
  readOnly: boolean;
  angleCss: string;
  ariaValueText: string;
}

export interface MpAngleSliderModel {
  getSnapshot(): MpAngleSliderSnapshot;
  subscribe(listener: (snapshot: MpAngleSliderSnapshot) => void): () => void;
  setValue(value: number): boolean;
  setFromPointer(dx: number, dy: number): boolean;
  step(delta: number): boolean;
  handleKey(key: string, shiftKey?: boolean): boolean;
  setWrap(wrap: boolean): boolean;
  setDisabled(disabled: boolean): boolean;
  setReadOnly(readOnly: boolean): boolean;
}

function normalizeMpAngle(value: number, min: number, max: number, wrap: boolean): number {
  if (!Number.isFinite(value)) return min;
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return min;
  if (wrap) {
    const mod = (((value - min) % span) + span) % span;
    return Number((min + mod).toFixed(6));
  }
  return Number(Math.min(max, Math.max(min, value)).toFixed(6));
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
export function pointerMpAngleFromCenter(dx: number, dy: number): number | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  if (dx === 0 && dy === 0) return null;
  const rad = Math.atan2(dx, -dy);
  const deg = (rad * 180) / Math.PI;
  return normalizeMpAngle(deg, 0, 360, true);
}

/**
 * Pure zero-DOM ES2022 AngleSlider model safe for uni-app and WeChat Mini-Program
 * runtimes. Supports circular wrap/clamp modes, Shift 10x acceleration, PageUp/PageDown
 * large steps, Home/End, clockwise 12-o'clock pointer math, and finite guards.
 */
export function createMpAngleSliderModel(
  options: MpAngleSliderOptions = {}
): MpAngleSliderModel {
  const rawMin = options.min !== undefined && Number.isFinite(options.min) ? options.min : 0;
  const rawMax = options.max !== undefined && Number.isFinite(options.max) ? options.max : 360;
  const min = rawMax > rawMin ? rawMin : 0;
  const max = rawMax > rawMin ? rawMax : 360;
  const stepSize =
    options.step !== undefined && Number.isFinite(options.step) && options.step > 0
      ? options.step
      : 1;
  const largeStep =
    options.largeStep !== undefined && Number.isFinite(options.largeStep) && options.largeStep > 0
      ? options.largeStep
      : 45;

  let wrap = options.wrap ?? true;
  let disabled = Boolean(options.disabled);
  let readOnly = Boolean(options.readOnly);
  const initRaw =
    options.defaultValue !== undefined && Number.isFinite(options.defaultValue)
      ? options.defaultValue
      : min;
  let value = normalizeMpAngle(snapToStep(initRaw, min, stepSize), min, max, wrap);

  const listeners = new Set<(snapshot: MpAngleSliderSnapshot) => void>();

  const getSnapshot = (): MpAngleSliderSnapshot => ({
    value,
    min,
    max,
    step: stepSize,
    largeStep,
    wrap,
    disabled,
    readOnly,
    angleCss: `${value}deg`,
    ariaValueText: `${value}°`,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of listeners) {
      listener(snap);
    }
  };

  const commit = (rawNext: number): boolean => {
    if (disabled || readOnly || !Number.isFinite(rawNext)) return false;
    const next = normalizeMpAngle(snapToStep(rawNext, min, stepSize), min, max, wrap);
    if (next === value) return false;
    value = next;
    options.onValueChange?.(next);
    emit();
    return true;
  };

  const setValue = (nextValue: number): boolean => commit(nextValue);

  const setFromPointer = (dx: number, dy: number): boolean => {
    if (disabled || readOnly) return false;
    const deg = pointerMpAngleFromCenter(dx, dy);
    if (deg === null) return false;
    const scaled = min + (deg / 360) * (max - min);
    return commit(scaled);
  };

  const step = (delta: number): boolean => {
    if (disabled || readOnly || !Number.isFinite(delta)) return false;
    return commit(value + delta);
  };

  const handleKey = (key: string, shiftKey = false): boolean => {
    if (disabled || readOnly) return false;
    const accel = shiftKey ? stepSize * 10 : stepSize;
    if (key === 'ArrowRight' || key === 'ArrowUp') {
      commit(value + accel);
      return true;
    }
    if (key === 'ArrowLeft' || key === 'ArrowDown') {
      commit(value - accel);
      return true;
    }
    if (key === 'PageUp') {
      commit(value + largeStep);
      return true;
    }
    if (key === 'PageDown') {
      commit(value - largeStep);
      return true;
    }
    if (key === 'Home') {
      commit(min);
      return true;
    }
    if (key === 'End') {
      commit(wrap ? max - stepSize : max);
      return true;
    }
    return false;
  };

  const setWrap = (nextWrap: boolean): boolean => {
    const coerced = Boolean(nextWrap);
    if (coerced === wrap) return false;
    wrap = coerced;
    value = normalizeMpAngle(snapToStep(value, min, stepSize), min, max, wrap);
    emit();
    return true;
  };

  const setDisabled = (nextDisabled: boolean): boolean => {
    const coerced = Boolean(nextDisabled);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit();
    return true;
  };

  const setReadOnly = (nextReadOnly: boolean): boolean => {
    const coerced = Boolean(nextReadOnly);
    if (coerced === readOnly) return false;
    readOnly = coerced;
    emit();
    return true;
  };

  const subscribe = (listener: (snapshot: MpAngleSliderSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    setValue,
    setFromPointer,
    step,
    handleKey,
    setWrap,
    setDisabled,
    setReadOnly,
  };
}
