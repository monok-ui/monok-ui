export interface MpDisclosureGroupOptions {
  itemIds: readonly string[];
  allowsMultipleExpanded?: boolean;
  defaultExpandedIds?: readonly string[];
  disabled?: boolean;
  onExpandedChange?: (expandedIds: string[]) => void;
}

export interface MpDisclosureGroupSnapshot {
  expandedIds: string[];
  allowsMultipleExpanded: boolean;
  disabled: boolean;
}

export interface MpDisclosureGroupModel {
  getSnapshot(): MpDisclosureGroupSnapshot;
  subscribe(listener: (snapshot: MpDisclosureGroupSnapshot) => void): () => void;
  toggle(id: string): string[];
  expand(id: string): string[];
  collapse(id: string): string[];
  expandAll(): string[];
  collapseAll(): string[];
  setAllowsMultiple(next: boolean): boolean;
  setDisabled(next: boolean): boolean;
  setItemIds(nextItemIds: readonly string[]): void;
  reset(): void;
}

function normalizeUniqueIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (typeof id !== 'string' || id.length === 0 || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/**
 * Pure zero-DOM ES2022 disclosure-group controller safe for uni-app and
 * WeChat Mini-Program runtimes. Manages single/multiple expansion, disabled
 * guards, bulk expandAll/collapseAll, and stale ID pruning.
 */
export function createMpDisclosureGroupModel(
  options: MpDisclosureGroupOptions
): MpDisclosureGroupModel {
  let validIds = normalizeUniqueIds(options.itemIds);
  let validSet = new Set(validIds);
  let allowsMultiple = Boolean(options.allowsMultipleExpanded);
  let disabled = Boolean(options.disabled);

  const seedInitial = (): string[] => {
    const out: string[] = [];
    for (const id of options.defaultExpandedIds ?? []) {
      if (!validSet.has(id) || out.includes(id)) continue;
      out.push(id);
      if (!allowsMultiple) break;
    }
    return out;
  };

  let expandedIds = seedInitial();
  const listeners = new Set<(snapshot: MpDisclosureGroupSnapshot) => void>();

  const getSnapshot = (): MpDisclosureGroupSnapshot => ({
    expandedIds: [...expandedIds],
    allowsMultipleExpanded: allowsMultiple,
    disabled,
  });

  const emit = (changedExpanded = false): void => {
    if (changedExpanded) {
      options.onExpandedChange?.([...expandedIds]);
    }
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
    toggle(id) {
      if (disabled || !validSet.has(id)) return [...expandedIds];
      const isOpen = expandedIds.includes(id);
      if (isOpen) {
        expandedIds = expandedIds.filter((entry) => entry !== id);
      } else {
        expandedIds = allowsMultiple ? [...expandedIds, id] : [id];
      }
      emit(true);
      return [...expandedIds];
    },
    expand(id) {
      if (disabled || !validSet.has(id) || expandedIds.includes(id)) {
        return [...expandedIds];
      }
      expandedIds = allowsMultiple ? [...expandedIds, id] : [id];
      emit(true);
      return [...expandedIds];
    },
    collapse(id) {
      if (disabled || !expandedIds.includes(id)) return [...expandedIds];
      expandedIds = expandedIds.filter((entry) => entry !== id);
      emit(true);
      return [...expandedIds];
    },
    expandAll() {
      if (disabled || !allowsMultiple) return [...expandedIds];
      const sameLength = expandedIds.length === validIds.length;
      if (sameLength && validIds.every((id) => expandedIds.includes(id))) {
        return [...expandedIds];
      }
      expandedIds = [...validIds];
      emit(true);
      return [...expandedIds];
    },
    collapseAll() {
      if (disabled || expandedIds.length === 0) return [...expandedIds];
      expandedIds = [];
      emit(true);
      return [...expandedIds];
    },
    setAllowsMultiple(next) {
      const normalized = Boolean(next);
      if (normalized === allowsMultiple) return false;
      allowsMultiple = normalized;
      let changedExpanded = false;
      if (!allowsMultiple && expandedIds.length > 1) {
        expandedIds = [expandedIds[0]!];
        changedExpanded = true;
      }
      emit(changedExpanded);
      return true;
    },
    setDisabled(next) {
      const normalized = Boolean(next);
      if (normalized === disabled) return false;
      disabled = normalized;
      emit(false);
      return true;
    },
    setItemIds(nextItemIds) {
      validIds = normalizeUniqueIds(nextItemIds);
      validSet = new Set(validIds);
      const filtered = expandedIds.filter((id) => validSet.has(id));
      const changedExpanded = filtered.length !== expandedIds.length;
      expandedIds = filtered;
      emit(changedExpanded);
    },
    reset() {
      const next = seedInitial();
      const changedExpanded =
        next.length !== expandedIds.length || next.some((id, idx) => id !== expandedIds[idx]);
      expandedIds = next;
      emit(changedExpanded);
    },
  };
}
