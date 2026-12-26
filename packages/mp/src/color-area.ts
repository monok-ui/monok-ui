export type MpColorAreaDirection = 'ltr' | 'rtl';

export type MpColorAreaKey =
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'ArrowUp'
  | 'ArrowDown'
  | 'Home'
  | 'End';

export interface MpColorAreaPoint {
  readonly x: number;
  readonly y: number;
}

export interface MpColorAreaOptions {
  defaultValue?: MpColorAreaPoint;
  step?: number;
  coarseStep?: number;
  dir?: MpColorAreaDirection;
  disabled?: boolean;
  onChange?: (point: MpColorAreaPoint) => void;
}

export interface MpColorAreaSnapshot {
  x: number;
  y: number;
  step: number;
  coarseStep: number;
  dir: MpColorAreaDirection;
  disabled: boolean;
  isDragging: boolean;
  ariaValueText: string;
}

export interface MpColorAreaModel {
  getSnapshot(): MpColorAreaSnapshot;
  subscribe(listener: (snapshot: MpColorAreaSnapshot) => void): () => void;
  set(x: number, y: number): boolean;
  move(dxSteps: number, dySteps: number, coarse?: boolean): boolean;
  handleKey(key: MpColorAreaKey, shiftKey?: boolean): boolean;
  dragStart(): boolean;
  dragEnd(): boolean;
  setDir(next: MpColorAreaDirection): boolean;
  setDisabled(next: boolean): boolean;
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

/**
 * Pure zero-DOM ES2022 2D ColorArea controller safe for uni-app and WeChat
 * Mini-Program runtimes. Clamps `x, y` to `[0, 1]` with `Number.isFinite`
 * guards, mirrors `ArrowLeft`/`ArrowRight` in RTL, and supports fine (`0.01`)
 * and coarse (`0.1`) stepping.
 */
export function createMpColorAreaModel(
  options: MpColorAreaOptions = {}
): MpColorAreaModel {
  const fineStep = clampStep(options.step, 0.01);
  const coarseStep = clampStep(options.coarseStep, 0.1);
  let x = clampUnit(options.defaultValue?.x, 0.5);
  let y = clampUnit(options.defaultValue?.y, 0.5);
  let dir: MpColorAreaDirection = options.dir === 'rtl' ? 'rtl' : 'ltr';
  let disabled = Boolean(options.disabled);
  let isDragging = false;
  const listeners = new Set<(snapshot: MpColorAreaSnapshot) => void>();

  const getSnapshot = (): MpColorAreaSnapshot => ({
    x,
    y,
    step: fineStep,
    coarseStep,
    dir,
    disabled,
    isDragging,
    ariaValueText: `${Math.round(x * 100)}%, ${Math.round(y * 100)}%`,
  });

  const emit = (pointChanged = false): void => {
    if (pointChanged) {
      options.onChange?.({ x, y });
    }
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const applyPoint = (nextX: number, nextY: number): boolean => {
    const cx = clampUnit(nextX, x);
    const cy = clampUnit(nextY, y);
    if (cx === x && cy === y) return false;
    x = cx;
    y = cy;
    emit(true);
    return true;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set(nextX, nextY) {
      if (disabled || !Number.isFinite(nextX) || !Number.isFinite(nextY)) return false;
      return applyPoint(nextX, nextY);
    },
    move(dxSteps, dySteps, coarse = false) {
      if (disabled || !Number.isFinite(dxSteps) || !Number.isFinite(dySteps)) return false;
      const delta = coarse ? coarseStep : fineStep;
      return applyPoint(x + dxSteps * delta, y + dySteps * delta);
    },
    handleKey(key, shiftKey = false) {
      if (disabled) return false;
      const delta = shiftKey ? coarseStep : fineStep;
      const isRtl = dir === 'rtl';
      switch (key) {
        case 'ArrowLeft':
          return applyPoint(x + (isRtl ? delta : -delta), y);
        case 'ArrowRight':
          return applyPoint(x + (isRtl ? -delta : delta), y);
        case 'ArrowUp':
          return applyPoint(x, y + delta);
        case 'ArrowDown':
          return applyPoint(x, y - delta);
        case 'Home':
          return applyPoint(0, y);
        case 'End':
          return applyPoint(1, y);
      }
    },
    dragStart() {
      if (disabled || isDragging) return false;
      isDragging = true;
      emit(false);
      return true;
    },
    dragEnd() {
      if (!isDragging) return false;
      isDragging = false;
      emit(false);
      return true;
    },
    setDir(next) {
      const normalized: MpColorAreaDirection = next === 'rtl' ? 'rtl' : 'ltr';
      if (normalized === dir) return false;
      dir = normalized;
      emit(false);
      return true;
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      if (disabled && isDragging) {
        isDragging = false;
      }
      emit(false);
      return true;
    },
  };
}
