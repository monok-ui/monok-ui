import { createStoreMachine, type Machine } from '../kernel.js';

export interface ComboboxOption {
  /** Unique value passed to `onValueChange`. */
  value: string;
  /** Visible text that search matches first. */
  label: string;
  /** Extra words that match without being shown. */
  keywords?: string[];
  /** Skipped by the keyboard and not selectable. */
  disabled?: boolean;
}

/**
 * Pure Behavior Contract `@monok/combobox@1` (Base UI–inspired searchable select).
 */
export interface ComboboxProps {
  value?: string;
  defaultValue?: string;
  inputValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  items: ComboboxOption[];
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  onInputValueChange?: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
}

interface ComboboxInternalState {
  value: string | null;
  inputValue: string;
  open: boolean;
  highlightedValue: string | null;
  cachedKey: string;
  cachedFiltered: ComboboxOption[];
}

export interface ComboboxSnapshot {
  value: string | null;
  selectedOption: ComboboxOption | null;
  inputValue: string;
  open: boolean;
  filteredItems: ComboboxOption[];
  highlightedValue: string | null;
  disabled: boolean;
}

export type ComboboxEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'INPUT'; value: string }
  | { type: 'HIGHLIGHT'; value: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' }
  | { type: 'SELECT'; value?: string }
  | { type: 'CLEAR' }
  /** Model-to-view sync (form reset): updates value and text without emitting callbacks. */
  | { type: 'SYNC_EXTERNAL'; value: string | null };

export type ComboboxMachine = Machine<ComboboxSnapshot, ComboboxEvent, ComboboxProps>;

function filterOptions(items: ComboboxOption[], query: string): ComboboxOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.value.toLowerCase().includes(q) ||
      (item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
  );
}

function labelFor(items: ComboboxOption[], value: string | null): string {
  return items.find((i) => i.value === value)?.label ?? '';
}

export function createComboboxMachine(initialProps: ComboboxProps): ComboboxMachine {
  const initialValue = initialProps.value ?? initialProps.defaultValue ?? null;
  const initialLabel =
    initialProps.inputValue ??
    initialProps.items.find((i) => i.value === initialValue)?.label ??
    '';

  const project = (internal: ComboboxInternalState, props: ComboboxProps): ComboboxSnapshot => {
    const value = props.value !== undefined ? props.value : internal.value;
    const inputValue = props.inputValue !== undefined ? props.inputValue : internal.inputValue;
    const open = props.open !== undefined ? props.open : internal.open;
    const selectedOption = props.items.find((i) => i.value === value) ?? null;
    // Text that still equals the selected label is not a search: reopening lists every option.
    const query = selectedOption && inputValue === selectedOption.label ? '' : inputValue;
    const cacheKey = `${query}::${JSON.stringify(props.items)}`;
    if (internal.cachedKey !== cacheKey) {
      internal.cachedKey = cacheKey;
      internal.cachedFiltered = filterOptions(props.items, query);
    }
    const filteredItems = internal.cachedFiltered;
    const highlightValid =
      internal.highlightedValue !== null &&
      filteredItems.some((i) => i.value === internal.highlightedValue && !i.disabled);
    const highlightedValue = highlightValid
      ? internal.highlightedValue
      : filteredItems.find((i) => !i.disabled)?.value ?? null;
    return {
      value,
      selectedOption,
      inputValue,
      open,
      filteredItems,
      highlightedValue,
      disabled: Boolean(props.disabled),
    };
  };

  return createStoreMachine<
    ComboboxInternalState,
    ComboboxEvent,
    ComboboxProps,
    ComboboxSnapshot
  >({
    initialProps,
    initialState: {
      value: initialValue,
      inputValue: initialLabel,
      open: initialProps.open ?? initialProps.defaultOpen ?? false,
      highlightedValue: initialValue,
      cachedKey: '',
      cachedFiltered: [],
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const value = next.value !== undefined ? next.value : state.value;
      let inputValue = next.inputValue !== undefined ? next.inputValue : state.inputValue;
      if (next.inputValue === undefined && value !== state.value) {
        inputValue = labelFor(next.items, value);
      }
      const open = next.open !== undefined ? next.open : state.open;
      if (value === state.value && inputValue === state.inputValue && open === state.open) {
        return state;
      }
      return { ...state, value, inputValue, open };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      if (snap.disabled && event.type !== 'CLOSE') return state;
      const enabled = snap.filteredItems.filter((i) => !i.disabled);

      switch (event.type) {
        case 'OPEN':
          if (snap.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          return {
            ...state,
            highlightedValue: snap.value ?? state.highlightedValue,
            open: props.open !== undefined ? state.open : true,
          };
        case 'CLOSE': {
          if (!snap.open) return state;
          // Text that was never committed falls back to the selected option's label.
          const committedLabel = labelFor(props.items, snap.value);
          effects.defer(() => {
            if (snap.inputValue !== committedLabel) props.onInputValueChange?.(committedLabel);
            props.onOpenChange?.(false);
          });
          return {
            ...state,
            inputValue: props.inputValue !== undefined ? state.inputValue : committedLabel,
            open: props.open !== undefined ? state.open : false,
          };
        }
        case 'INPUT': {
          const cleared = event.value === '' && snap.value !== null && snap.value !== '';
          effects.defer(() => {
            props.onInputValueChange?.(event.value);
            if (cleared) props.onValueChange?.('');
            if (!snap.open) props.onOpenChange?.(true);
          });
          const nextFiltered = filterOptions(props.items, event.value);
          return {
            ...state,
            value: cleared && props.value === undefined ? null : state.value,
            inputValue: props.inputValue !== undefined ? state.inputValue : event.value,
            open: props.open !== undefined ? state.open : true,
            highlightedValue: nextFiltered.find((i) => !i.disabled)?.value ?? null,
          };
        }
        case 'HIGHLIGHT': {
          const target = props.items.find((i) => i.value === event.value);
          if (!target || target.disabled) return state;
          return { ...state, highlightedValue: event.value };
        }
        case 'NAVIGATE': {
          if (enabled.length === 0) return state;
          const idx = enabled.findIndex((i) => i.value === snap.highlightedValue);
          let nextIdx = 0;
          if (event.direction === 'first') nextIdx = 0;
          else if (event.direction === 'last') nextIdx = enabled.length - 1;
          else if (event.direction === 'next') nextIdx = idx >= 0 ? (idx + 1) % enabled.length : 0;
          else nextIdx = idx >= 0 ? (idx - 1 + enabled.length) % enabled.length : enabled.length - 1;
          return {
            ...state,
            open: props.open !== undefined ? state.open : true,
            highlightedValue: enabled[nextIdx]!.value,
          };
        }
        case 'SELECT': {
          const targetValue = event.value ?? snap.highlightedValue;
          const option = props.items.find((i) => i.value === targetValue && !i.disabled);
          if (!option) return state;
          effects.defer(() => {
            props.onValueChange?.(option.value);
            props.onInputValueChange?.(option.label);
            props.onOpenChange?.(false);
          });
          return {
            ...state,
            value: props.value !== undefined ? state.value : option.value,
            inputValue: props.inputValue !== undefined ? state.inputValue : option.label,
            open: props.open !== undefined ? state.open : false,
            highlightedValue: option.value,
            cachedKey: '',
          };
        }
        case 'CLEAR':
          effects.defer(() => {
            props.onValueChange?.('');
            props.onInputValueChange?.('');
          });
          return {
            ...state,
            value: props.value !== undefined ? state.value : null,
            inputValue: props.inputValue !== undefined ? state.inputValue : '',
            highlightedValue: null,
          };
        case 'SYNC_EXTERNAL':
          return {
            ...state,
            value: event.value,
            inputValue: labelFor(props.items, event.value),
            highlightedValue: event.value,
          };
        default:
          return state;
      }
    },
  });
}
