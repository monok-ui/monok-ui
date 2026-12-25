export interface PickerOption<TValue = string> {
  value: TValue;
  label: string;
  disabled?: boolean;
  children?: PickerOption<TValue>[];
}

export interface PickerTuple<TValue = string> {
  value: TValue;
  label: string;
  index: number;
}

export interface PickerSnapshot<TValue = string> {
  mode: 'independent' | 'cascade';
  columns: PickerOption<TValue>[][];
  indices: number[];
  selectedOptions: Array<PickerOption<TValue> | null>;
  values: Array<TValue | undefined>;
  labels: string[];
}

export interface PickerOptions<TValue = string> {
  /** Independent multi-column options (ignored if `tree` is provided). */
  columns?: PickerOption<TValue>[][];
  /** Cascading dependent tree options (each node may define `children`). */
  tree?: PickerOption<TValue>[];
  /** Optional explicit column depth for cascading mode. */
  depth?: number;
  /** Initial selected row index per column. */
  initialIndices?: number[];
  /** Called whenever a column changes index. */
  onColumnChange?: (columnIndex: number, optionIndex: number, snapshot: PickerSnapshot<TValue>) => void;
  /** Called whenever selected values change. */
  onChange?: (snapshot: PickerSnapshot<TValue>) => void;
  /** Called when `confirm()` is invoked. */
  onConfirm?: (snapshot: PickerSnapshot<TValue>) => void;
}

export interface PickerModel<TValue = string> {
  getSnapshot(): PickerSnapshot<TValue>;
  subscribe(listener: (snapshot: PickerSnapshot<TValue>) => void): () => void;
  setColumnIndex(columnIndex: number, optionIndex: number): boolean;
  setIndices(nextIndices: number[]): boolean;
  setValues(nextValues: TValue[]): boolean;
  setColumns(nextColumns: PickerOption<TValue>[][]): void;
  setTree(nextTree: PickerOption<TValue>[], nextDepth?: number): void;
  getSelectedTuples(): PickerTuple<TValue>[];
  confirm(): PickerSnapshot<TValue>;
  reset(): void;
}

function firstEnabledIndex<TValue>(col: PickerOption<TValue>[]): number {
  if (col.length === 0) return 0;
  const idx = col.findIndex((opt) => !opt.disabled);
  return idx >= 0 ? idx : 0;
}

function resolveEnabledIndex<TValue>(col: PickerOption<TValue>[], rawIndex: number): number {
  if (col.length === 0) return 0;
  const clamped = Math.max(0, Math.min(col.length - 1, Math.trunc(Number.isFinite(rawIndex) ? rawIndex : 0)));
  if (!col[clamped]?.disabled) return clamped;

  // Prefer nearest enabled option forward, then backward.
  for (let i = clamped + 1; i < col.length; i++) {
    if (!col[i]?.disabled) return i;
  }
  for (let i = clamped - 1; i >= 0; i--) {
    if (!col[i]?.disabled) return i;
  }
  return clamped;
}

function resolveCascadeColumns<TValue>(
  tree: PickerOption<TValue>[],
  desiredIndices: number[],
  depth?: number
): { columns: PickerOption<TValue>[][]; indices: number[] } {
  const columns: PickerOption<TValue>[][] = [];
  const indices: number[] = [];
  let level: PickerOption<TValue>[] = tree;
  const maxDepth =
    depth !== undefined && Number.isFinite(depth) && depth > 0
      ? Math.floor(depth)
      : Number.POSITIVE_INFINITY;

  let colIdx = 0;
  while (colIdx < maxDepth && level.length > 0) {
    columns.push(level);
    const chosenIdx = resolveEnabledIndex(level, desiredIndices[colIdx] ?? firstEnabledIndex(level));
    indices.push(chosenIdx);
    const chosen = level[chosenIdx];
    level = chosen?.children ?? [];
    colIdx += 1;
  }

  // Pad trailing empty columns when an explicit depth exceeds the active branch length.
  if (Number.isFinite(maxDepth)) {
    while (columns.length < maxDepth) {
      columns.push([]);
      indices.push(0);
    }
  }

  return { columns, indices };
}

/**
 * Pure zero-DOM multi-column independent and cascading dependent wheel-picker
 * state model for uni-app `<picker-view>`, Mini-Programs, React Native, and Web.
 */
export function createPickerModel<TValue = string>(
  options: PickerOptions<TValue> = {}
): PickerModel<TValue> {
  const listeners = new Set<(snapshot: PickerSnapshot<TValue>) => void>();

  let mode: 'independent' | 'cascade' = options.tree ? 'cascade' : 'independent';
  let sourceColumns: PickerOption<TValue>[][] = options.columns ? options.columns.map((c) => [...c]) : [];
  let sourceTree: PickerOption<TValue>[] = options.tree ? [...options.tree] : [];
  let cascadeDepth: number | undefined = options.depth;

  const initialSeed = options.initialIndices ? [...options.initialIndices] : [];
  let resolvedColumns: PickerOption<TValue>[][] = [];
  let indices: number[] = [];

  const recompute = (seedIndices: number[], resetFromColumn?: number) => {
    if (mode === 'cascade') {
      const prepared = seedIndices.slice();
      if (resetFromColumn !== undefined) {
        for (let i = resetFromColumn + 1; i < prepared.length; i++) {
          prepared[i] = 0;
        }
      }
      const next = resolveCascadeColumns(sourceTree, prepared, cascadeDepth);
      resolvedColumns = next.columns;
      indices = next.indices;
    } else {
      resolvedColumns = sourceColumns.map((col) => col);
      indices = resolvedColumns.map((col, colIdx) =>
        resolveEnabledIndex(col, seedIndices[colIdx] ?? firstEnabledIndex(col))
      );
    }
  };

  recompute(initialSeed);

  const getSnapshot = (): PickerSnapshot<TValue> => {
    const selectedOptions = resolvedColumns.map((col, colIdx) => col[indices[colIdx] ?? 0] ?? null);
    return {
      mode,
      columns: resolvedColumns.map((col) => [...col]),
      indices: [...indices],
      selectedOptions,
      values: selectedOptions.map((opt) => (opt ? opt.value : undefined)),
      labels: selectedOptions.map((opt) => (opt ? opt.label : '')),
    };
  };

  const notify = () => {
    const snapshot = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const indicesEqual = (a: number[], b: number[]): boolean =>
    a.length === b.length && a.every((v, i) => v === b[i]);

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setColumnIndex(columnIndex, optionIndex) {
      if (columnIndex < 0 || columnIndex >= resolvedColumns.length) return false;
      const col = resolvedColumns[columnIndex];
      if (!col || col.length === 0) return false;
      const prevIndices = [...indices];
      const nextTarget = resolveEnabledIndex(col, optionIndex);
      if (nextTarget === indices[columnIndex] && mode === 'independent') {
        return false;
      }

      const seed = [...indices];
      seed[columnIndex] = nextTarget;
      recompute(seed, mode === 'cascade' ? columnIndex : undefined);

      if (indicesEqual(prevIndices, indices)) return false;

      const snapshot = getSnapshot();
      notify();
      options.onColumnChange?.(columnIndex, indices[columnIndex] ?? 0, snapshot);
      options.onChange?.(snapshot);
      return true;
    },
    setIndices(nextIndices) {
      const prevIndices = [...indices];
      recompute(nextIndices);
      if (indicesEqual(prevIndices, indices)) return false;
      const snapshot = getSnapshot();
      notify();
      options.onChange?.(snapshot);
      return true;
    },
    setValues(nextValues) {
      const prevIndices = [...indices];
      if (mode === 'cascade') {
        const seed: number[] = [];
        let level = sourceTree;
        for (let i = 0; i < nextValues.length; i++) {
          if (level.length === 0) break;
          const matchIdx = level.findIndex((opt) => opt.value === nextValues[i] && !opt.disabled);
          const chosenIdx = matchIdx >= 0 ? matchIdx : firstEnabledIndex(level);
          seed.push(chosenIdx);
          level = level[chosenIdx]?.children ?? [];
        }
        recompute(seed);
      } else {
        const seed = resolvedColumns.map((col, colIdx) => {
          if (colIdx >= nextValues.length) return indices[colIdx] ?? firstEnabledIndex(col);
          const matchIdx = col.findIndex((opt) => opt.value === nextValues[colIdx] && !opt.disabled);
          return matchIdx >= 0 ? matchIdx : indices[colIdx] ?? firstEnabledIndex(col);
        });
        recompute(seed);
      }

      if (indicesEqual(prevIndices, indices)) return false;
      const snapshot = getSnapshot();
      notify();
      options.onChange?.(snapshot);
      return true;
    },
    setColumns(nextColumns) {
      mode = 'independent';
      sourceColumns = nextColumns.map((col) => [...col]);
      recompute(indices);
      const snapshot = getSnapshot();
      notify();
      options.onChange?.(snapshot);
    },
    setTree(nextTree, nextDepth) {
      mode = 'cascade';
      sourceTree = [...nextTree];
      cascadeDepth = nextDepth;
      recompute([]);
      const snapshot = getSnapshot();
      notify();
      options.onChange?.(snapshot);
    },
    getSelectedTuples() {
      const tuples: PickerTuple<TValue>[] = [];
      for (let i = 0; i < resolvedColumns.length; i++) {
        const idx = indices[i] ?? 0;
        const opt = resolvedColumns[i]?.[idx];
        if (opt) {
          tuples.push({ value: opt.value, label: opt.label, index: idx });
        }
      }
      return tuples;
    },
    confirm() {
      const snapshot = getSnapshot();
      options.onConfirm?.(snapshot);
      return snapshot;
    },
    reset() {
      recompute(initialSeed);
      const snapshot = getSnapshot();
      notify();
      options.onChange?.(snapshot);
    },
  };
}
