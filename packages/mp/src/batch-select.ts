export interface MpBatchSelectItem {
  id: string;
  disabled?: boolean;
}

export interface MpBatchSelectOptions {
  items?: readonly MpBatchSelectItem[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (selectedIds: readonly string[]) => void;
}

export interface MpBatchSelectSnapshot {
  selectedIds: readonly string[];
  anchorId: string | null;
  selectedCount: number;
  selectableCount: number;
  allSelected: boolean;
  indeterminate: boolean;
}

export interface MpBatchSelectModel {
  getSnapshot(): MpBatchSelectSnapshot;
  subscribe(listener: (snapshot: MpBatchSelectSnapshot) => void): () => void;
  toggle(id: string, shiftKey?: boolean): boolean;
  selectRange(fromId: string, toId: string): boolean;
  selectAll(): boolean;
  clear(): boolean;
  setItems(items: readonly MpBatchSelectItem[]): boolean;
  isSelected(id: string): boolean;
  reset(): boolean;
}

function sanitizeItems(items: readonly MpBatchSelectItem[] | undefined): MpBatchSelectItem[] {
  if (!items) return [];
  const seen = new Set<string>();
  const out: MpBatchSelectItem[] = [];
  for (const item of items) {
    if (typeof item.id !== 'string') continue;
    const id = item.id.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, disabled: Boolean(item.disabled) });
  }
  return out;
}

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const id of a) {
    if (!b.has(id)) return false;
  }
  return true;
}

/**
 * Pure zero-DOM ES2022 batch-selection controller safe for uni-app and WeChat
 * Mini-Program runtimes. Supports single toggle, Shift-range selection, select
 * all, clear, disabled item skipping, stale ID pruning, and a memoized frozen
 * `selectedIds` array reference.
 */
export function createMpBatchSelectModel(
  options: MpBatchSelectOptions = {}
): MpBatchSelectModel {
  let items = sanitizeItems(options.items);
  const listeners = new Set<(snapshot: MpBatchSelectSnapshot) => void>();

  const buildEnabledMap = (): Map<string, number> => {
    const map = new Map<string, number>();
    items.forEach((item, index) => {
      if (!item.disabled) {
        map.set(item.id, index);
      }
    });
    return map;
  };

  let enabledIndexById = buildEnabledMap();

  const buildInitialSelection = (ids: readonly string[] | undefined): Set<string> => {
    const next = new Set<string>();
    if (!ids) return next;
    for (const raw of ids) {
      if (enabledIndexById.has(raw)) {
        next.add(raw);
      }
    }
    return next;
  };

  const orderSelection = (set: Set<string>): readonly string[] => {
    const ordered: string[] = [];
    for (const item of items) {
      if (set.has(item.id)) {
        ordered.push(item.id);
      }
    }
    return Object.freeze(ordered);
  };

  let selectedSet = buildInitialSelection(options.defaultSelectedIds);
  let anchorId: string | null = null;
  let cachedSelectedIds: readonly string[] = orderSelection(selectedSet);

  const syncCachedSelection = (): void => {
    cachedSelectedIds = orderSelection(selectedSet);
  };

  const getSnapshot = (): MpBatchSelectSnapshot => {
    const selectableCount = enabledIndexById.size;
    const selectedCount = cachedSelectedIds.length;
    return {
      selectedIds: cachedSelectedIds,
      anchorId,
      selectedCount,
      selectableCount,
      allSelected: selectableCount > 0 && selectedCount === selectableCount,
      indeterminate: selectedCount > 0 && selectedCount < selectableCount,
    };
  };

  const emit = (selectionChanged: boolean): void => {
    if (selectionChanged) {
      syncCachedSelection();
      options.onSelectionChange?.(cachedSelectedIds);
    }
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const applyRange = (fromId: string, toId: string): boolean => {
    const fromIdx = enabledIndexById.get(fromId);
    const toIdx = enabledIndexById.get(toId);
    if (fromIdx === undefined || toIdx === undefined) return false;

    const start = Math.min(fromIdx, toIdx);
    const end = Math.max(fromIdx, toIdx);
    const nextSet = new Set(selectedSet);
    for (let i = start; i <= end; i += 1) {
      const item = items[i]!;
      if (!item.disabled) {
        nextSet.add(item.id);
      }
    }

    const selectionChanged = !setsEqual(selectedSet, nextSet);
    const anchorChanged = anchorId !== toId;
    if (!selectionChanged && !anchorChanged) return false;

    selectedSet = nextSet;
    anchorId = toId;
    emit(selectionChanged);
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
    toggle(id, shiftKey = false) {
      if (!enabledIndexById.has(id)) return false;
      if (shiftKey && anchorId !== null && enabledIndexById.has(anchorId)) {
        return applyRange(anchorId, id);
      }

      if (selectedSet.has(id)) {
        selectedSet.delete(id);
      } else {
        selectedSet.add(id);
      }
      anchorId = id;
      emit(true);
      return true;
    },
    selectRange(fromId, toId) {
      return applyRange(fromId, toId);
    },
    selectAll() {
      const nextSet = new Set<string>();
      for (const item of items) {
        if (!item.disabled) {
          nextSet.add(item.id);
        }
      }
      if (setsEqual(selectedSet, nextSet)) return false;
      selectedSet = nextSet;
      emit(true);
      return true;
    },
    clear() {
      if (selectedSet.size === 0 && anchorId === null) return false;
      const selectionChanged = selectedSet.size > 0;
      selectedSet = new Set<string>();
      anchorId = null;
      emit(selectionChanged);
      return true;
    },
    setItems(nextItems) {
      items = sanitizeItems(nextItems);
      enabledIndexById = buildEnabledMap();

      const nextSet = new Set<string>();
      for (const id of selectedSet) {
        if (enabledIndexById.has(id)) {
          nextSet.add(id);
        }
      }
      const selectionChanged = !setsEqual(selectedSet, nextSet);
      selectedSet = nextSet;

      if (anchorId !== null && !enabledIndexById.has(anchorId)) {
        anchorId = null;
      }

      emit(selectionChanged);
      return true;
    },
    isSelected(id) {
      return selectedSet.has(id);
    },
    reset() {
      const nextSet = buildInitialSelection(options.defaultSelectedIds);
      const selectionChanged = !setsEqual(selectedSet, nextSet);
      const anchorChanged = anchorId !== null;
      if (!selectionChanged && !anchorChanged) return false;
      selectedSet = nextSet;
      anchorId = null;
      emit(selectionChanged);
      return true;
    },
  };
}
