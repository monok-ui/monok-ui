export interface MpActionBarOptions {
  selectedCount?: number;
  disabled?: boolean;
  onAction?: (actionId: string) => void;
  onClear?: (previousCount: number) => void;
}

export interface MpActionBarSnapshot {
  selectedCount: number;
  isOpen: boolean;
  busyActionId: string | null;
  isBusy: boolean;
  disabled: boolean;
}

export interface MpActionBarModel {
  getSnapshot(): MpActionBarSnapshot;
  subscribe(listener: (snapshot: MpActionBarSnapshot) => void): () => void;
  setSelectedCount(next: number): boolean;
  setDisabled(next: boolean): boolean;
  startAction(actionId: string): boolean;
  finishAction(): boolean;
  triggerAction(actionId: string): boolean;
  clear(): boolean;
  reset(): boolean;
}

function clampSelectedCount(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return 0;
  return Math.floor(raw);
}

/**
 * Pure zero-DOM ES2022 bulk-selection ActionBar controller safe for uni-app
 * and WeChat Mini-Program runtimes. Auto-closes when count reaches 0, enforces
 * finite non-negative clamping, and provides a busy-action lock.
 */
export function createMpActionBarModel(options: MpActionBarOptions = {}): MpActionBarModel {
  let selectedCount = clampSelectedCount(options.selectedCount);
  let disabled = Boolean(options.disabled);
  let busyActionId: string | null = null;
  const listeners = new Set<(snapshot: MpActionBarSnapshot) => void>();

  const getSnapshot = (): MpActionBarSnapshot => ({
    selectedCount,
    isOpen: selectedCount > 0,
    busyActionId,
    isBusy: busyActionId !== null,
    disabled,
  });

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
    setSelectedCount(next) {
      const normalized = clampSelectedCount(next);
      if (normalized === selectedCount) return false;
      selectedCount = normalized;
      if (selectedCount === 0) {
        busyActionId = null;
      }
      emit();
      return true;
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      if (disabled) {
        busyActionId = null;
      }
      emit();
      return true;
    },
    startAction(actionId) {
      if (disabled || selectedCount === 0 || busyActionId !== null) return false;
      const trimmed = actionId.trim();
      if (!trimmed) return false;
      busyActionId = trimmed;
      options.onAction?.(trimmed);
      emit();
      return true;
    },
    finishAction() {
      if (busyActionId === null) return false;
      busyActionId = null;
      emit();
      return true;
    },
    triggerAction(actionId) {
      if (disabled || selectedCount === 0 || busyActionId !== null) return false;
      const trimmed = actionId.trim();
      if (!trimmed) return false;
      options.onAction?.(trimmed);
      return true;
    },
    clear() {
      if (disabled || selectedCount === 0 || busyActionId !== null) return false;
      const previousCount = selectedCount;
      selectedCount = 0;
      busyActionId = null;
      options.onClear?.(previousCount);
      emit();
      return true;
    },
    reset() {
      if (selectedCount === 0 && busyActionId === null) return false;
      selectedCount = 0;
      busyActionId = null;
      emit();
      return true;
    },
  };
}
