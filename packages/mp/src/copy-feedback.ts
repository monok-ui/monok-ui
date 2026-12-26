export type MpCopyFeedbackStatus = 'idle' | 'copied' | 'error';

export interface MpCopyFeedbackOptions {
  value?: string;
  timeoutMs?: number;
  disabled?: boolean;
  now?: () => number;
  onCopy?: (value: string) => void;
  onStatusChange?: (status: MpCopyFeedbackStatus) => void;
}

export interface MpCopyFeedbackSnapshot {
  value: string;
  status: MpCopyFeedbackStatus;
  copied: boolean;
  expiresAtMs: number | null;
  disabled: boolean;
}

export interface MpCopyFeedbackModel {
  getSnapshot(): MpCopyFeedbackSnapshot;
  subscribe(listener: (snapshot: MpCopyFeedbackSnapshot) => void): () => void;
  setValue(next: string): boolean;
  markCopied(): boolean;
  markError(): boolean;
  tick(): boolean;
  reset(): boolean;
  setTimeoutMs(next: number): boolean;
  setDisabled(next: boolean): boolean;
}

function safeTimeoutMs(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return 3000;
  return Math.min(30_000, Math.floor(raw));
}

/**
 * Pure zero-DOM ES2022 CopyFeedback lifecycle controller safe for uni-app and
 * WeChat Mini-Program runtimes. Manages `idle -> copied | error` with an
 * injectable `now()` clock for deterministic timeout expiration.
 */
export function createMpCopyFeedbackModel(
  options: MpCopyFeedbackOptions = {}
): MpCopyFeedbackModel {
  let value = options.value ?? '';
  let timeoutMs = safeTimeoutMs(options.timeoutMs);
  let disabled = Boolean(options.disabled);
  let status: MpCopyFeedbackStatus = 'idle';
  let expiresAtMs: number | null = null;
  const clock = options.now ?? (() => Date.now());
  const listeners = new Set<(snapshot: MpCopyFeedbackSnapshot) => void>();

  const getSnapshot = (): MpCopyFeedbackSnapshot => ({
    value,
    status,
    copied: status === 'copied',
    expiresAtMs,
    disabled,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const transition = (
    nextStatus: MpCopyFeedbackStatus,
    nextExpiry: number | null,
    fireCopy: boolean
  ): boolean => {
    status = nextStatus;
    expiresAtMs = nextExpiry;
    if (fireCopy) {
      options.onCopy?.(value);
    }
    options.onStatusChange?.(nextStatus);
    emit();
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
    setValue(next) {
      if (next === value) return false;
      value = next;
      emit();
      return true;
    },
    markCopied() {
      if (disabled) return false;
      return transition('copied', clock() + timeoutMs, true);
    },
    markError() {
      if (disabled) return false;
      return transition('error', clock() + timeoutMs, false);
    },
    tick() {
      if (status === 'idle' || expiresAtMs === null) return false;
      if (clock() >= expiresAtMs) {
        return transition('idle', null, false);
      }
      return false;
    },
    reset() {
      if (status === 'idle' && expiresAtMs === null) return false;
      return transition('idle', null, false);
    },
    setTimeoutMs(next) {
      const normalized = safeTimeoutMs(next);
      if (normalized === timeoutMs) return false;
      timeoutMs = normalized;
      emit();
      return true;
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      if (disabled && status !== 'idle') {
        status = 'idle';
        expiresAtMs = null;
        options.onStatusChange?.('idle');
      }
      emit();
      return true;
    },
  };
}
