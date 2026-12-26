export interface MpCountdownButtonSnapshot {
  cooldownSeconds: number;
  remainingSeconds: number;
  coolingDown: boolean;
  disabled: boolean;
  buttonDisabled: boolean;
  idleLabel: string;
  displayLabel: string;
}

export interface MpCountdownButtonOptions {
  cooldownSeconds?: number;
  idleLabel?: string;
  disabled?: boolean;
  onSend?: (snapshot: MpCountdownButtonSnapshot) => void;
  onComplete?: (snapshot: MpCountdownButtonSnapshot) => void;
  onChange?: (snapshot: MpCountdownButtonSnapshot) => void;
}

export interface MpCountdownButtonModel {
  getSnapshot(): MpCountdownButtonSnapshot;
  subscribe(listener: (snapshot: MpCountdownButtonSnapshot) => void): () => void;
  trigger(): boolean;
  tick(seconds?: number): boolean;
  reset(): void;
  setDisabled(next: boolean): boolean;
  setCooldownSeconds(next: number): boolean;
  setIdleLabel(next: string): boolean;
}

function normalizeCooldownSeconds(raw: number | undefined, fallback = 60): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.max(1, Math.floor(raw));
}

/**
 * Pure zero-DOM deterministic cooldown button controller safe for uni-app and
 * WeChat Mini-Program runtimes. Uses explicit `tick(seconds)` progression with
 * zero internal `setInterval`, disabled/cooldown guards, and safe `reset()`.
 */
export function createMpCountdownButtonModel(
  options: MpCountdownButtonOptions = {}
): MpCountdownButtonModel {
  let cooldownSeconds = normalizeCooldownSeconds(options.cooldownSeconds, 60);
  let idleLabel =
    typeof options.idleLabel === 'string' && options.idleLabel.trim().length > 0
      ? options.idleLabel.trim()
      : 'Send code';
  let disabled = Boolean(options.disabled);
  let remainingSeconds = 0;
  let coolingDown = false;
  const listeners = new Set<(snapshot: MpCountdownButtonSnapshot) => void>();

  const getSnapshot = (): MpCountdownButtonSnapshot => ({
    cooldownSeconds,
    remainingSeconds,
    coolingDown,
    disabled,
    buttonDisabled: disabled || coolingDown,
    idleLabel,
    displayLabel: coolingDown ? `${idleLabel} (${remainingSeconds}s)` : idleLabel,
  });

  const emit = (): MpCountdownButtonSnapshot => {
    const snap = getSnapshot();
    options.onChange?.(snap);
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
    return snap;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    trigger() {
      if (disabled || coolingDown) return false;
      remainingSeconds = cooldownSeconds;
      coolingDown = true;
      const snap = emit();
      options.onSend?.(snap);
      return true;
    },
    tick(seconds = 1) {
      if (!coolingDown || !Number.isFinite(seconds) || seconds <= 0) return false;
      const step = Math.floor(seconds);
      if (step <= 0) return false;
      remainingSeconds = Math.max(0, remainingSeconds - step);
      const completed = remainingSeconds === 0;
      if (completed) {
        coolingDown = false;
      }
      const snap = emit();
      if (completed) {
        options.onComplete?.(snap);
      }
      return true;
    },
    reset() {
      remainingSeconds = 0;
      coolingDown = false;
      emit();
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      emit();
      return true;
    },
    setCooldownSeconds(next) {
      const normalized = normalizeCooldownSeconds(next, 60);
      if (normalized === cooldownSeconds) return false;
      cooldownSeconds = normalized;
      emit();
      return true;
    },
    setIdleLabel(next) {
      const normalized =
        typeof next === 'string' && next.trim().length > 0 ? next.trim() : 'Send code';
      if (normalized === idleLabel) return false;
      idleLabel = normalized;
      emit();
      return true;
    },
  };
}
