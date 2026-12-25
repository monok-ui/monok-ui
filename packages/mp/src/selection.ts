export type MpSelectionMode = 'single' | 'multiple';

export interface MpSelectionOptions {
  /** Ordered list of candidate item keys. */
  keys: readonly string[];
  /** Keys excluded from selection, `toggle`, and `toggleAll`. */
  disabledKeys?: readonly string[];
  /** Selection cardinality (`'single'` or `'multiple'`, defaults to `'multiple'`). */
  mode?: MpSelectionMode;
  /** Initial selected keys (filtered to valid enabled keys). */
  initialSelectedKeys?: readonly string[];
  /** Invoked whenever the selected key list changes. */
  onSelectionChange?: (selectedKeys: string[]) => void;
}

export interface MpSelectionSnapshot {
  mode: MpSelectionMode;
  selectedKeys: string[];
  selectedCount: number;
  selectableCount: number;
  allSelected: boolean;
  someSelected: boolean;
  indeterminate: boolean;
}

export interface MpSelectionModel {
  getSnapshot(): MpSelectionSnapshot;
  subscribe(listener: (snapshot: MpSelectionSnapshot) => void): () => void;
  isSelected(key: string): boolean;
  toggle(key: string): boolean;
  toggleAll(): boolean;
  selectAll(): boolean;
  clear(): boolean;
  setKeys(keys: readonly string[], disabledKeys?: readonly string[]): void;
  setMode(mode: MpSelectionMode): void;
}

function dedupe(items: readonly string[]): string[] {
  return [...new Set(items)];
}

/**
 * Pure zero-DOM ES2022 selection state model for Mini-Program & uni-app lists,
 * tables, and pickers. Supports `single` / `multiple`, `toggle`, `toggleAll`,
 * `clear`, `allSelected`, `indeterminate`, and disabled key exclusion.
 */
export function createMpSelectionModel(options: MpSelectionOptions): MpSelectionModel {
  let mode: MpSelectionMode = options.mode ?? 'multiple';
  let keys: string[] = dedupe(options.keys);
  let disabledKeys: Set<string> = new Set(options.disabledKeys ?? []);
  const listeners = new Set<(snapshot: MpSelectionSnapshot) => void>();

  const getSelectableKeys = (): string[] => keys.filter((k) => !disabledKeys.has(k));

  const filterValidSelected = (raw: readonly string[]): string[] => {
    const valid = new Set(getSelectableKeys());
    const filtered = dedupe(raw).filter((k) => valid.has(k));
    return mode === 'single' ? filtered.slice(0, 1) : filtered;
  };

  let selected: string[] = filterValidSelected(options.initialSelectedKeys ?? []);

  const buildSnapshot = (): MpSelectionSnapshot => {
    const selectableCount = getSelectableKeys().length;
    const selectedCount = selected.length;
    const allSelected = selectableCount > 0 && selectedCount === selectableCount;
    const someSelected = selectedCount > 0;
    return {
      mode,
      selectedKeys: [...selected],
      selectedCount,
      selectableCount,
      allSelected,
      someSelected,
      indeterminate: someSelected && !allSelected,
    };
  };

  const commit = (nextSelected: string[], notifySelectionChange = true): void => {
    selected = nextSelected;
    const snapshot = buildSnapshot();
    if (notifySelectionChange) {
      options.onSelectionChange?.([...selected]);
    }
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const arraysEqual = (a: readonly string[], b: readonly string[]): boolean => {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  };

  return {
    getSnapshot: buildSnapshot,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    isSelected(key) {
      return selected.includes(key);
    },

    toggle(key) {
      if (!keys.includes(key) || disabledKeys.has(key)) return false;

      if (mode === 'single') {
        const next = selected[0] === key ? [] : [key];
        commit(next);
        return true;
      }

      const next = selected.includes(key)
        ? selected.filter((k) => k !== key)
        : [...selected, key];
      commit(next);
      return true;
    },

    toggleAll() {
      if (mode === 'single') return false;
      const selectable = getSelectableKeys();
      if (selectable.length === 0) return false;
      const next = selected.length === selectable.length ? [] : selectable;
      commit(next);
      return true;
    },

    selectAll() {
      if (mode === 'single') return false;
      const selectable = getSelectableKeys();
      if (selectable.length === 0 || selected.length === selectable.length) return false;
      commit(selectable);
      return true;
    },

    clear() {
      if (selected.length === 0) return false;
      commit([]);
      return true;
    },

    setKeys(nextKeys, nextDisabledKeys) {
      const prevSelectableCount = getSelectableKeys().length;
      keys = dedupe(nextKeys);
      if (nextDisabledKeys !== undefined) {
        disabledKeys = new Set(nextDisabledKeys);
      }
      const nextSelected = filterValidSelected(selected);
      const selectionChanged = !arraysEqual(selected, nextSelected);
      const selectableChanged = prevSelectableCount !== getSelectableKeys().length;
      if (selectionChanged || selectableChanged) {
        commit(nextSelected, selectionChanged);
      }
    },

    setMode(nextMode) {
      if (mode === nextMode) return;
      mode = nextMode;
      const nextSelected = filterValidSelected(selected);
      const selectionChanged = !arraysEqual(selected, nextSelected);
      commit(nextSelected, selectionChanged);
    },
  };
}
