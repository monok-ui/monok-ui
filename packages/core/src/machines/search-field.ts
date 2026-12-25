import { createStoreMachine, type Machine } from '../kernel.js';

export interface SearchFieldProps {
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  maxRecent?: number;
  defaultRecent?: readonly string[];
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear?: () => void;
}

export interface SearchFieldSnapshot {
  value: string;
  hasValue: boolean;
  showClear: boolean;
  submittedQuery: string | null;
  recentQueries: string[];
  disabled: boolean;
  readOnly: boolean;
}

export type SearchFieldEvent =
  | { type: 'CHANGE'; value: string }
  | { type: 'SUBMIT'; isComposing?: boolean }
  | { type: 'CLEAR' }
  | { type: 'KEY'; key: string; isComposing?: boolean }
  | { type: 'PICK_RECENT'; query: string }
  | { type: 'CLEAR_RECENT' };

export type SearchFieldMachine = Machine<SearchFieldSnapshot, SearchFieldEvent, SearchFieldProps>;

interface SearchFieldInternalState {
  value: string;
  submittedQuery: string | null;
  recent: string[];
  cachedKey: string;
  cachedRecent: string[];
}

function safeMaxRecent(raw?: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return 5;
  return Math.max(0, Math.min(20, Math.floor(raw)));
}

function pushRecent(list: readonly string[], query: string, max: number): string[] {
  if (max <= 0) return [];
  const norm = query.trim();
  if (!norm) return list.slice(0, max);
  const lower = norm.toLowerCase();
  const deduped = list.filter((item) => item.toLowerCase() !== lower);
  return [norm, ...deduped].slice(0, max);
}

/**
 * Pure zero-DOM React Aria-inspired `SearchField` state machine.
 * Handles `Escape` clear, IME-safe `Enter` submit, and memoized deduplicated recent queries.
 */
export function createSearchFieldMachine(initialProps: SearchFieldProps = {}): SearchFieldMachine {
  const maxInit = safeMaxRecent(initialProps.maxRecent);
  const initRecent = (initialProps.defaultRecent ?? [])
    .map((q) => q.trim())
    .filter(Boolean)
    .slice(0, maxInit);

  const project = (state: SearchFieldInternalState, props: SearchFieldProps): SearchFieldSnapshot => {
    const limit = safeMaxRecent(props.maxRecent);
    const key = `${limit}\u0001${state.recent.join('\u0000')}`;
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedRecent = state.recent.slice(0, limit);
    }
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    const hasValue = state.value.length > 0;
    return {
      value: state.value,
      hasValue,
      showClear: hasValue && !disabled && !readOnly,
      submittedQuery: state.submittedQuery,
      recentQueries: state.cachedRecent,
      disabled,
      readOnly,
    };
  };

  return createStoreMachine<
    SearchFieldInternalState,
    SearchFieldEvent,
    SearchFieldProps,
    SearchFieldSnapshot
  >({
    initialProps,
    initialState: {
      value: initialProps.defaultValue ?? '',
      submittedQuery: null,
      recent: initRecent,
      cachedKey: '',
      cachedRecent: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      const disabled = Boolean(props.disabled);
      const readOnly = Boolean(props.readOnly);
      if (disabled) return state;

      const submitCurrent = () => {
        const trimmed = state.value.trim();
        const limit = safeMaxRecent(props.maxRecent);
        const nextRecent = trimmed ? pushRecent(state.recent, trimmed, limit) : state.recent;
        effects.defer(() => props.onSubmit?.(trimmed));
        return {
          ...state,
          submittedQuery: trimmed,
          recent: nextRecent,
          cachedKey: '',
        };
      };

      const clearCurrent = () => {
        if (state.value.length === 0) return state;
        effects.defer(() => {
          props.onValueChange?.('');
          props.onClear?.();
        });
        return { ...state, value: '', submittedQuery: null };
      };

      if (event.type === 'CHANGE') {
        if (readOnly) return state;
        if (event.value === state.value) return state;
        effects.defer(() => props.onValueChange?.(event.value));
        return { ...state, value: event.value };
      }

      if (event.type === 'SUBMIT') {
        if (event.isComposing) return state;
        return submitCurrent();
      }

      if (event.type === 'CLEAR') {
        if (readOnly) return state;
        return clearCurrent();
      }

      if (event.type === 'KEY') {
        if (event.isComposing) return state;
        if (event.key === 'Escape') {
          if (readOnly) return state;
          return clearCurrent();
        }
        if (event.key === 'Enter') {
          return submitCurrent();
        }
        return state;
      }

      if (event.type === 'PICK_RECENT') {
        if (readOnly) return state;
        const picked = event.query.trim();
        if (!picked) return state;
        const limit = safeMaxRecent(props.maxRecent);
        const nextRecent = pushRecent(state.recent, picked, limit);
        effects.defer(() => {
          props.onValueChange?.(picked);
          props.onSubmit?.(picked);
        });
        return {
          ...state,
          value: picked,
          submittedQuery: picked,
          recent: nextRecent,
          cachedKey: '',
        };
      }

      if (event.type === 'CLEAR_RECENT') {
        if (state.recent.length === 0) return state;
        return { ...state, recent: [], cachedKey: '' };
      }

      return state;
    },
  });
}
