export type MpInlineConfirmPhase = 'idle' | 'armed' | 'confirmed';
export type MpInlineConfirmPressResult = 'armed' | 'confirmed' | 'ignored';

export interface MpInlineConfirmOptions {
  armingGuardMs?: number;
  autoResetMs?: number;
  disabled?: boolean;
  now?: () => number;
  onConfirm?: () => void;
  onPhaseChange?: (phase: MpInlineConfirmPhase) => void;
}

export interface MpInlineConfirmSnapshot {
  phase: MpInlineConfirmPhase;
  armedAtMs: number | null;
  disabled: boolean;
}

export interface MpInlineConfirmModel {
  getSnapshot(): MpInlineConfirmSnapshot;
  subscribe(listener: (snapshot: MpInlineConfirmSnapshot) => void): () => void;
  press(): MpInlineConfirmPressResult;
  cancel(): boolean;
  tick(): boolean;
  reset(): void;
  setDisabled(next: boolean): boolean;
}

function normalizeGuardMs(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return 250;
  return Math.floor(raw);
}

function normalizeResetMs(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return 4000;
  return Math.floor(raw);
}

/**
 * Pure zero-DOM ES2022 two-step inline confirmation controller safe for uni-app
 * and WeChat Mini-Program runtimes. Uses an injectable `now()` clock, guards
 * rapid accidental double-clicks via `armingGuardMs`, and expires armed state
 * via explicit `tick()` once `autoResetMs` has elapsed.
 */
export function createMpInlineConfirmModel(
  options: MpInlineConfirmOptions = {}
): MpInlineConfirmModel {
  const clock = options.now ?? (() => Date.now());
  const guardMs = normalizeGuardMs(options.armingGuardMs);
  const resetMs = normalizeResetMs(options.autoResetMs);

  let phase: MpInlineConfirmPhase = 'idle';
  let armedAtMs: number | null = null;
  let disabled = Boolean(options.disabled);
  const listeners = new Set<(snapshot: MpInlineConfirmSnapshot) => void>();

  const getSnapshot = (): MpInlineConfirmSnapshot => ({
    phase,
    armedAtMs,
    disabled,
  });

  const emit = (phaseChanged = false, confirmed = false): void => {
    if (phaseChanged) {
      options.onPhaseChange?.(phase);
    }
    if (confirmed) {
      options.onConfirm?.();
    }
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    press() {
      if (disabled) return 'ignored';
      const now = clock();

      if (phase === 'idle') {
        phase = 'armed';
        armedAtMs = now;
        emit(true, false);
        return 'armed';
      }

      if (phase === 'armed') {
        if (armedAtMs !== null && now - armedAtMs < guardMs) {
          return 'ignored';
        }
        phase = 'confirmed';
        armedAtMs = null;
        emit(true, true);
        return 'confirmed';
      }

      return 'ignored';
    },
    cancel() {
      if (phase !== 'armed') return false;
      phase = 'idle';
      armedAtMs = null;
      emit(true, false);
      return true;
    },
    tick() {
      if (phase !== 'armed' || armedAtMs === null) return false;
      if (clock() - armedAtMs >= resetMs) {
        phase = 'idle';
        armedAtMs = null;
        emit(true, false);
        return true;
      }
      return false;
    },
    reset() {
      const phaseChanged = phase !== 'idle';
      phase = 'idle';
      armedAtMs = null;
      emit(phaseChanged, false);
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      let phaseChanged = false;
      if (disabled && phase === 'armed') {
        phase = 'idle';
        armedAtMs = null;
        phaseChanged = true;
      }
      emit(phaseChanged, false);
      return true;
    },
  };
}
