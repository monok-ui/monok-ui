export interface MpSearchFieldOptions {
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  maxRecent?: number;
  defaultRecent?: readonly string[];
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear?: () => void;
}

export interface MpSearchFieldSnapshot {
  value: string;
  hasValue: boolean;
  showClear: boolean;
  submittedQuery: string | null;
  recentQueries: string[];
  disabled: boolean;
  readOnly: boolean;
}

export interface MpSearchFieldModel {
  getSnapshot(): MpSearchFieldSnapshot;
  subscribe(listener: (snapshot: MpSearchFieldSnapshot) => void): () => void;
  setValue(value: string): boolean;
  submit(isComposing?: boolean): boolean;
  clear(): boolean;
  handleKey(key: string, isComposing?: boolean): boolean;
  pickRecent(query: string): boolean;
  clearRecent(): boolean;
  setDisabled(disabled: boolean): boolean;
  setReadOnly(readOnly: boolean): boolean;
}

function safeMaxRecent(raw?: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return 5;
  return Math.max(0, Math.min(20, Math.floor(raw)));
}

function pushRecentQuery(list: readonly string[], query: string, max: number): string[] {
  if (max <= 0) return [];
  const norm = query.trim();
  if (!norm) return list.slice(0, max);
  const lower = norm.toLowerCase();
  const deduped = list.filter((item) => item.toLowerCase() !== lower);
  return [norm, ...deduped].slice(0, max);
}

function dedupeInitialRecent(items: readonly string[] | undefined, max: number): string[] {
  if (!items || max <= 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    out.push(trimmed);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Pure zero-DOM ES2022 SearchField state model safe for uni-app and
 * WeChat Mini-Program runtimes. Supports `Escape` clear, IME-safe `Enter`
 * submit, and deduplicated recent query history.
 */
export function createMpSearchFieldModel(options: MpSearchFieldOptions = {}): MpSearchFieldModel {
  const maxRecent = safeMaxRecent(options.maxRecent);
  let value = options.defaultValue ?? '';
  let submittedQuery: string | null = null;
  let recent: string[] = dedupeInitialRecent(options.defaultRecent, maxRecent);
  let disabled = Boolean(options.disabled);
  let readOnly = Boolean(options.readOnly);
  const listeners = new Set<(snapshot: MpSearchFieldSnapshot) => void>();

  const getSnapshot = (): MpSearchFieldSnapshot => {
    const hasValue = value.length > 0;
    return {
      value,
      hasValue,
      showClear: hasValue && !disabled && !readOnly,
      submittedQuery,
      recentQueries: recent.slice(0, maxRecent),
      disabled,
      readOnly,
    };
  };

  const emit = (): void => {
    const snapshot = getSnapshot();
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const setValue = (next: string): boolean => {
    if (disabled || readOnly) return false;
    const str = String(next ?? '');
    if (str === value) return false;
    value = str;
    options.onValueChange?.(value);
    emit();
    return true;
  };

  const submit = (isComposing = false): boolean => {
    if (disabled || isComposing) return false;
    const trimmed = value.trim();
    submittedQuery = trimmed;
    if (trimmed) {
      recent = pushRecentQuery(recent, trimmed, maxRecent);
    }
    options.onSubmit?.(trimmed);
    emit();
    return true;
  };

  const clear = (): boolean => {
    if (disabled || readOnly || value.length === 0) return false;
    value = '';
    submittedQuery = null;
    options.onValueChange?.('');
    options.onClear?.();
    emit();
    return true;
  };

  const handleKey = (key: string, isComposing = false): boolean => {
    if (disabled || isComposing) return false;
    if (key === 'Enter') {
      return submit(false);
    }
    if (key === 'Escape') {
      return clear();
    }
    return false;
  };

  const pickRecent = (query: string): boolean => {
    if (disabled || readOnly) return false;
    const picked = query.trim();
    if (!picked) return false;
    value = picked;
    submittedQuery = picked;
    recent = pushRecentQuery(recent, picked, maxRecent);
    options.onValueChange?.(picked);
    options.onSubmit?.(picked);
    emit();
    return true;
  };

  const clearRecent = (): boolean => {
    if (disabled || recent.length === 0) return false;
    recent = [];
    emit();
    return true;
  };

  const setDisabled = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit();
    return true;
  };

  const setReadOnly = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === readOnly) return false;
    readOnly = coerced;
    emit();
    return true;
  };

  const subscribe = (listener: (snapshot: MpSearchFieldSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    setValue,
    submit,
    clear,
    handleKey,
    pickRecent,
    clearRecent,
    setDisabled,
    setReadOnly,
  };
}
