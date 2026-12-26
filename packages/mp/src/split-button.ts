export interface MpSplitButtonOptions {
  defaultOpen?: boolean;
  disabled?: boolean;
  onPrimaryAction?: () => void;
  onOpenChange?: (open: boolean) => void;
}

export interface MpSplitButtonSnapshot {
  open: boolean;
  disabled: boolean;
}

export type MpSplitButtonKeyResult = 'opened' | 'closed' | 'ignored';

export interface MpSplitButtonModel {
  getSnapshot(): MpSplitButtonSnapshot;
  subscribe(listener: (snapshot: MpSplitButtonSnapshot) => void): () => void;
  openMenu(): boolean;
  closeMenu(): boolean;
  toggleMenu(): boolean;
  triggerPrimary(): boolean;
  handleKey(key: string, isComposing?: boolean, keyCode?: number): MpSplitButtonKeyResult;
  setDisabled(next: boolean): boolean;
  reset(): void;
}

/**
 * Pure zero-DOM split-button controller safe for uni-app and WeChat Mini-Program
 * runtimes. Tracks dropdown open/closed state, disabled guards, primary action
 * dispatch, and IME-safe `ArrowDown` / `Escape` keyboard transitions.
 */
export function createMpSplitButtonModel(
  options: MpSplitButtonOptions = {}
): MpSplitButtonModel {
  let disabled = Boolean(options.disabled);
  let open = !disabled && Boolean(options.defaultOpen);
  const listeners = new Set<(snapshot: MpSplitButtonSnapshot) => void>();

  const getSnapshot = (): MpSplitButtonSnapshot => ({ open, disabled });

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
    openMenu() {
      if (disabled || open) return false;
      open = true;
      options.onOpenChange?.(true);
      emit();
      return true;
    },
    closeMenu() {
      if (!open) return false;
      open = false;
      options.onOpenChange?.(false);
      emit();
      return true;
    },
    toggleMenu() {
      if (disabled) return false;
      open = !open;
      options.onOpenChange?.(open);
      emit();
      return open;
    },
    triggerPrimary() {
      if (disabled) return false;
      options.onPrimaryAction?.();
      if (open) {
        open = false;
        options.onOpenChange?.(false);
      }
      emit();
      return true;
    },
    handleKey(key, isComposing = false, keyCode) {
      if (disabled || isComposing || keyCode === 229) {
        return 'ignored';
      }
      if (key === 'ArrowDown' && !open) {
        open = true;
        options.onOpenChange?.(true);
        emit();
        return 'opened';
      }
      if (key === 'Escape' && open) {
        open = false;
        options.onOpenChange?.(false);
        emit();
        return 'closed';
      }
      return 'ignored';
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      let closedByDisable = false;
      if (disabled && open) {
        open = false;
        closedByDisable = true;
      }
      if (closedByDisable) {
        options.onOpenChange?.(false);
      }
      emit();
      return true;
    },
    reset() {
      const nextOpen = !disabled && Boolean(options.defaultOpen);
      const changed = nextOpen !== open;
      open = nextOpen;
      if (changed) {
        options.onOpenChange?.(open);
      }
      emit();
    },
  };
}
