export interface MpInputGroupOptions {
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  hasPrefix?: boolean;
  hasSuffix?: boolean;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
}

export interface MpInputGroupFlags {
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  hasPrefix?: boolean;
  hasSuffix?: boolean;
}

export interface MpInputGroupSnapshot {
  value: string;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  filled: boolean;
  showClear: boolean;
  hasPrefix: boolean;
  hasSuffix: boolean;
}

export interface MpInputGroupModel {
  getSnapshot(): MpInputGroupSnapshot;
  subscribe(listener: (snapshot: MpInputGroupSnapshot) => void): () => void;
  focus(): boolean;
  blur(): boolean;
  setValue(next: string): boolean;
  clear(): boolean;
  setFlags(partial: MpInputGroupFlags): boolean;
  reset(): boolean;
}

/**
 * Pure zero-DOM ES2022 InputGroup state controller matching
 * `packages/core/src/machines/input-group.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */
export function createMpInputGroupModel(options: MpInputGroupOptions = {}): MpInputGroupModel {
  const initialValue = options.value ?? options.defaultValue ?? '';
  let controlledValue: string | undefined = options.value;
  let internalValue = initialValue;
  let focused = false;
  let disabled = Boolean(options.disabled);
  let readOnly = Boolean(options.readOnly);
  let invalid = Boolean(options.invalid);
  let clearable = Boolean(options.clearable);
  let hasPrefix = Boolean(options.hasPrefix);
  let hasSuffix = Boolean(options.hasSuffix);
  const listeners = new Set<(snapshot: MpInputGroupSnapshot) => void>();

  const getSnapshot = (): MpInputGroupSnapshot => {
    const value = controlledValue ?? internalValue;
    const filled = value.length > 0;
    return {
      value,
      focused: !disabled && focused,
      disabled,
      readOnly,
      invalid,
      filled,
      showClear: clearable && filled && !disabled && !readOnly,
      hasPrefix,
      hasSuffix,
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
    focus() {
      if (disabled || focused) return false;
      focused = true;
      emit();
      return true;
    },
    blur() {
      if (!focused) return false;
      focused = false;
      emit();
      return true;
    },
    setValue(next) {
      if (disabled || readOnly) return false;
      const current = controlledValue ?? internalValue;
      if (next === current) return false;
      if (controlledValue === undefined) {
        internalValue = next;
        emit();
      }
      options.onValueChange?.(next);
      return true;
    },
    clear() {
      if (disabled || readOnly) return false;
      if (controlledValue === undefined) {
        internalValue = '';
        emit();
      }
      options.onClear?.();
      options.onValueChange?.('');
      return true;
    },
    setFlags(partial) {
      const nextDisabled = partial.disabled !== undefined ? Boolean(partial.disabled) : disabled;
      const nextReadOnly = partial.readOnly !== undefined ? Boolean(partial.readOnly) : readOnly;
      const nextInvalid = partial.invalid !== undefined ? Boolean(partial.invalid) : invalid;
      const nextClearable =
        partial.clearable !== undefined ? Boolean(partial.clearable) : clearable;
      const nextHasPrefix =
        partial.hasPrefix !== undefined ? Boolean(partial.hasPrefix) : hasPrefix;
      const nextHasSuffix =
        partial.hasSuffix !== undefined ? Boolean(partial.hasSuffix) : hasSuffix;
      if (
        nextDisabled === disabled &&
        nextReadOnly === readOnly &&
        nextInvalid === invalid &&
        nextClearable === clearable &&
        nextHasPrefix === hasPrefix &&
        nextHasSuffix === hasSuffix
      ) {
        return false;
      }
      disabled = nextDisabled;
      if (disabled) focused = false;
      readOnly = nextReadOnly;
      invalid = nextInvalid;
      clearable = nextClearable;
      hasPrefix = nextHasPrefix;
      hasSuffix = nextHasSuffix;
      emit();
      return true;
    },
    reset() {
      const nextInternal = options.defaultValue ?? '';
      if (internalValue === nextInternal && !focused) return false;
      internalValue = nextInternal;
      controlledValue = options.value;
      focused = false;
      emit();
      return true;
    },
  };
}
