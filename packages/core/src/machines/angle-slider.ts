/**
 * Zero-DOM ES2022 AngleSlider state machine benchmarked against Ark UI `AngleSlider` (Zag.js).
 * Supports circular wrap-around `[0, 360)` or clamped `[min, max]`, step quantization,
 * Shift 10x acceleration, PageUp/PageDown large steps, and 12-o'clock clockwise pointer math.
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

export interface AngleSliderState {
  value: number;
  min: number;
  max: number;
  step: number;
  largeStep: number;
  wrap: boolean;
  disabled: boolean;
  readOnly: boolean;
}

export type AngleSliderEvent =
  | { type: 'SET_VALUE'; value: number }
  | { type: 'SET_FROM_POINTER'; dx: number; dy: number }
  | { type: 'INCREMENT'; shiftKey?: boolean; large?: boolean }
  | { type: 'DECREMENT'; shiftKey?: boolean; large?: boolean }
  | { type: 'KEY_DOWN'; key: string; shiftKey?: boolean }
  | { type: 'HOME' }
  | { type: 'END' };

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
  // Avoid IEEE-754 drift such as 30.000000000000004.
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

export function createAngleSliderMachine(initialProps: AngleSliderProps = {}) {
  let props: AngleSliderProps = { ...initialProps };
  let cfg = sanitizeConfig(props);
  const startRaw = props.value ?? props.defaultValue ?? cfg.min;
  let internalValue = normalizeAngle(snapToStep(startRaw, cfg.min, cfg.step), cfg.min, cfg.max, cfg.wrap);

  const listeners = new Set<(state: AngleSliderState) => void>();

  function getValue(): number {
    if (props.value !== undefined && Number.isFinite(props.value)) {
      return normalizeAngle(snapToStep(props.value, cfg.min, cfg.step), cfg.min, cfg.max, cfg.wrap);
    }
    return internalValue;
  }

  function getState(): AngleSliderState {
    return {
      value: getValue(),
      min: cfg.min,
      max: cfg.max,
      step: cfg.step,
      largeStep: cfg.largeStep,
      wrap: cfg.wrap,
      disabled: Boolean(props.disabled),
      readOnly: Boolean(props.readOnly),
    };
  }

  function emit(): void {
    const snap = getState();
    for (const listener of listeners) {
      listener(snap);
    }
  }

  function commit(nextRaw: number): AngleSliderState {
    if (!Number.isFinite(nextRaw)) return getState();
    const next = normalizeAngle(snapToStep(nextRaw, cfg.min, cfg.step), cfg.min, cfg.max, cfg.wrap);
    const prev = getValue();
    if (next === prev) return getState();
    if (props.value === undefined) {
      internalValue = next;
    }
    props.onValueChange?.(next);
    emit();
    return getState();
  }

  function send(event: AngleSliderEvent): AngleSliderState {
    if (props.disabled || props.readOnly) return getState();
    const current = getValue();

    switch (event.type) {
      case 'SET_VALUE':
        return commit(event.value);
      case 'SET_FROM_POINTER': {
        const deg = pointerAngleFromCenter(event.dx, event.dy);
        if (deg === null) return getState();
        const scaled = cfg.min + (deg / 360) * (cfg.max - cfg.min);
        return commit(scaled);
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
          case 'ArrowUp':
            return send({ type: 'INCREMENT', shiftKey: event.shiftKey });
          case 'ArrowLeft':
          case 'ArrowDown':
            return send({ type: 'DECREMENT', shiftKey: event.shiftKey });
          case 'PageUp':
            return send({ type: 'INCREMENT', large: true });
          case 'PageDown':
            return send({ type: 'DECREMENT', large: true });
          case 'Home':
            return send({ type: 'HOME' });
          case 'End':
            return send({ type: 'END' });
          default:
            return getState();
        }
      }
    }
  }

  function patchProps(next: Partial<AngleSliderProps>): AngleSliderState {
    props = { ...props, ...next };
    cfg = sanitizeConfig(props);
    internalValue = normalizeAngle(snapToStep(internalValue, cfg.min, cfg.step), cfg.min, cfg.max, cfg.wrap);
    emit();
    return getState();
  }

  function getThumbProps() {
    const s = getState();
    return {
      role: 'slider' as const,
      tabIndex: s.disabled ? -1 : 0,
      'aria-valuemin': s.min,
      'aria-valuemax': s.max,
      'aria-valuenow': s.value,
      'aria-valuetext': `${s.value}°`,
      'aria-disabled': s.disabled || undefined,
      'aria-readonly': s.readOnly || undefined,
      'data-disabled': s.disabled ? 'true' : undefined,
      style: { '--mk-angle': `${s.value}deg` } as Record<string, string>,
    };
  }

  function subscribe(listener: (state: AngleSliderState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getState,
    send,
    patchProps,
    getThumbProps,
    subscribe,
  };
}
