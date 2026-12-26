export type MpSpinnerPhase = 'idle' | 'waiting' | 'visible';

export interface MpSpinnerOptions {
  loading?: boolean;
  delayMs?: number;
  label?: string;
  reducedMotion?: boolean;
}

export interface MpSpinnerSnapshot {
  loading: boolean;
  phase: MpSpinnerPhase;
  visible: boolean;
  label: string;
  reducedMotion: boolean;
  role: 'status' | undefined;
  ariaLive: 'polite' | undefined;
  opSeq: number;
  remainingDelayMs: number;
}

export interface MpSpinnerModel {
  getSnapshot(): MpSpinnerSnapshot;
  subscribe(listener: (snapshot: MpSpinnerSnapshot) => void): () => void;
  setLoading(nextLoading: boolean, nextDelayMs?: number): number;
  fireDelayTimer(seq: number): boolean;
  advance(deltaMs: number): boolean;
  setLabel(nextLabel: string | undefined): boolean;
  setReducedMotion(next: boolean): boolean;
  reset(): boolean;
}

function normalizeDelayMs(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 0;
  return Math.floor(raw);
}

function normalizeLabel(raw: string | undefined): string {
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : 'Loading';
}

/**
 * Pure zero-DOM ES2022 delayed Spinner state reducer matching
 * `packages/core/src/machines/spinner.ts` for uni-app & WeChat Mini-Programs.
 * Suppresses brief flashes on fast loads using monotonic `opSeq` guards and
 * deterministic `advance(deltaMs)` / `fireDelayTimer(opSeq)` transitions.
 */
export function createMpSpinnerModel(options: MpSpinnerOptions = {}): MpSpinnerModel {
  let loading = Boolean(options.loading);
  let delayMs = normalizeDelayMs(options.delayMs);
  let label = normalizeLabel(options.label);
  let reducedMotion = Boolean(options.reducedMotion);
  let opSeq = 0;
  let phase: MpSpinnerPhase = 'idle';
  let remainingDelayMs = 0;
  const listeners = new Set<(snapshot: MpSpinnerSnapshot) => void>();

  const syncInitial = (): void => {
    if (!loading) {
      phase = 'idle';
      remainingDelayMs = 0;
      return;
    }
    if (delayMs === 0) {
      phase = 'visible';
      remainingDelayMs = 0;
      return;
    }
    opSeq += 1;
    phase = 'waiting';
    remainingDelayMs = delayMs;
  };
  syncInitial();

  const getSnapshot = (): MpSpinnerSnapshot => {
    const visible = loading && phase === 'visible';
    return {
      loading,
      phase: loading ? phase : 'idle',
      visible,
      label,
      reducedMotion,
      role: visible ? 'status' : undefined,
      ariaLive: visible ? 'polite' : undefined,
      opSeq,
      remainingDelayMs: phase === 'waiting' ? remainingDelayMs : 0,
    };
  };

  const emit = (): void => {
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
    setLoading(nextLoading, nextDelayMs) {
      const normalizedLoading = Boolean(nextLoading);
      const normalizedDelay = nextDelayMs !== undefined ? normalizeDelayMs(nextDelayMs) : delayMs;
      const changedConfig = normalizedLoading !== loading || normalizedDelay !== delayMs;
      loading = normalizedLoading;
      delayMs = normalizedDelay;

      if (!loading) {
        const wasIdle = phase === 'idle' && !changedConfig;
        opSeq += 1;
        phase = 'idle';
        remainingDelayMs = 0;
        if (!wasIdle) emit();
        return opSeq;
      }

      if (delayMs === 0) {
        const wasVisible = phase === 'visible' && !changedConfig;
        phase = 'visible';
        remainingDelayMs = 0;
        if (!wasVisible) emit();
        return opSeq;
      }

      if (phase === 'visible' || phase === 'waiting') {
        if (changedConfig) emit();
        return opSeq;
      }

      opSeq += 1;
      phase = 'waiting';
      remainingDelayMs = delayMs;
      emit();
      return opSeq;
    },
    fireDelayTimer(seq) {
      if (!loading || phase !== 'waiting' || seq !== opSeq) return false;
      phase = 'visible';
      remainingDelayMs = 0;
      emit();
      return true;
    },
    advance(deltaMs) {
      if (!loading || phase !== 'waiting' || !Number.isFinite(deltaMs) || deltaMs <= 0) {
        return false;
      }
      remainingDelayMs = Math.max(0, remainingDelayMs - deltaMs);
      if (remainingDelayMs === 0) {
        phase = 'visible';
        emit();
        return true;
      }
      return false;
    },
    setLabel(nextLabel) {
      const normalized = normalizeLabel(nextLabel);
      if (normalized === label) return false;
      label = normalized;
      emit();
      return true;
    },
    setReducedMotion(next) {
      const normalized = Boolean(next);
      if (normalized === reducedMotion) return false;
      reducedMotion = normalized;
      emit();
      return true;
    },
    reset() {
      if (!loading && phase === 'idle' && remainingDelayMs === 0) return false;
      opSeq += 1;
      loading = false;
      phase = 'idle';
      remainingDelayMs = 0;
      emit();
      return true;
    },
  };
}
