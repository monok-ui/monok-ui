export interface MpGridListItem {
  id: string;
  textValue: string;
  disabled?: boolean;
}

export type MpGridListSelectionMode = 'none' | 'single' | 'multiple';

export interface MpGridListKeyModifiers {
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

export interface MpGridListOptions {
  items: readonly MpGridListItem[];
  selectionMode?: MpGridListSelectionMode;
  defaultSelectedIds?: readonly string[];
  disabled?: boolean;
  pageSize?: number;
  typeaheadTimeoutMs?: number;
  now?: () => number;
  onSelectionChange?: (selectedIds: string[]) => void;
  onFocusChange?: (focusedId: string | null) => void;
  onActivate?: (id: string) => void;
}

export interface MpGridListSnapshot {
  items: MpGridListItem[];
  focusedId: string | null;
  anchorId: string | null;
  selectedIds: string[];
  innerFocusActive: boolean;
  selectionMode: MpGridListSelectionMode;
  disabled: boolean;
}

export interface MpGridListModel {
  getSnapshot(): MpGridListSnapshot;
  subscribe(listener: (snapshot: MpGridListSnapshot) => void): () => void;
  setItems(nextItems: readonly MpGridListItem[]): void;
  focusItem(id: string): boolean;
  toggleSelect(id: string, shiftKey?: boolean): boolean;
  selectAll(): boolean;
  clearSelection(): boolean;
  typeahead(char: string): boolean;
  handleKey(key: string, mods?: MpGridListKeyModifiers): boolean;
  setDisabled(disabled: boolean): boolean;
}

/**
 * Pure zero-DOM ES2022 GridList model safe for uni-app and WeChat Mini-Program
 * runtimes. Supports `none | single | multiple` selection, disabled skipping,
 * Shift+Arrow range selection, Ctrl/Cmd+A select-all, wrap-around typeahead,
 * inner-focus tracking, and stale ID pruning on `setItems`.
 */
export function createMpGridListModel(options: MpGridListOptions): MpGridListModel {
  let items: MpGridListItem[] = options.items.map((item) => ({ ...item }));
  const selectionMode: MpGridListSelectionMode =
    options.selectionMode === 'single' || options.selectionMode === 'multiple'
      ? options.selectionMode
      : 'none';
  const pageSize =
    options.pageSize !== undefined && Number.isFinite(options.pageSize) && options.pageSize > 0
      ? Math.floor(options.pageSize)
      : 5;
  const typeaheadTimeoutMs =
    options.typeaheadTimeoutMs !== undefined &&
    Number.isFinite(options.typeaheadTimeoutMs) &&
    options.typeaheadTimeoutMs > 0
      ? options.typeaheadTimeoutMs
      : 600;
  const nowFn = () => (options.now ? options.now() : Date.now());

  const enabledIds = (): string[] => items.filter((item) => !item.disabled).map((item) => item.id);
  const existsEnabled = (id: string | null): boolean =>
    id !== null && items.some((item) => item.id === id && !item.disabled);

  const sanitizeSelection = (raw: readonly string[]): string[] => {
    if (selectionMode === 'none') return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of raw) {
      if (seen.has(id) || !existsEnabled(id)) continue;
      seen.add(id);
      out.push(id);
      if (selectionMode === 'single') break;
    }
    return out;
  };

  let disabled = Boolean(options.disabled);
  let selectedIds = sanitizeSelection(options.defaultSelectedIds ?? []);
  let focusedId: string | null = enabledIds()[0] ?? null;
  let anchorId: string | null = focusedId;
  let innerFocusActive = false;
  let typeaheadBuffer = '';
  let lastTypeaheadAt = 0;

  const listeners = new Set<(snapshot: MpGridListSnapshot) => void>();

  const getSnapshot = (): MpGridListSnapshot => ({
    items: items.map((item) => ({ ...item })),
    focusedId,
    anchorId,
    selectedIds: selectedIds.slice(),
    innerFocusActive,
    selectionMode,
    disabled,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of listeners) {
      listener(snap);
    }
  };

  const arraysEqual = (a: readonly string[], b: readonly string[]): boolean => {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  };

  const commitSelection = (raw: readonly string[]): boolean => {
    const next = sanitizeSelection(raw);
    const changed = !arraysEqual(next, selectedIds);
    selectedIds = next;
    if (changed) {
      options.onSelectionChange?.(next.slice());
    }
    return changed;
  };

  const moveFocus = (nextId: string | null): boolean => {
    if (nextId === focusedId) return false;
    focusedId = nextId;
    innerFocusActive = false;
    options.onFocusChange?.(nextId);
    return true;
  };

  const findAdjacentEnabled = (fromId: string | null, delta: number): string | null => {
    const enabled = enabledIds();
    if (enabled.length === 0) return null;
    if (!fromId) return (delta >= 0 ? enabled[0] : enabled[enabled.length - 1]) ?? null;
    const idx = enabled.indexOf(fromId);
    if (idx === -1) return enabled[0] ?? null;
    const nextIdx = Math.max(0, Math.min(enabled.length - 1, idx + delta));
    return enabled[nextIdx] ?? null;
  };

  const selectRange = (fromId: string, toId: string): string[] => {
    const enabled = enabledIds();
    const a = enabled.indexOf(fromId);
    const b = enabled.indexOf(toId);
    if (a === -1 || b === -1) return [toId];
    const start = Math.min(a, b);
    const end = Math.max(a, b);
    return enabled.slice(start, end + 1);
  };

  const setItems = (nextItems: readonly MpGridListItem[]): void => {
    items = nextItems.map((item) => ({ ...item }));
    const selectionChanged = !arraysEqual(selectedIds, sanitizeSelection(selectedIds));
    selectedIds = sanitizeSelection(selectedIds);
    if (selectionChanged) {
      options.onSelectionChange?.(selectedIds.slice());
    }
    if (!existsEnabled(focusedId)) {
      focusedId = enabledIds()[0] ?? null;
      innerFocusActive = false;
      options.onFocusChange?.(focusedId);
    }
    if (!existsEnabled(anchorId)) {
      anchorId = focusedId;
    }
    emit();
  };

  const focusItem = (id: string): boolean => {
    if (disabled || !existsEnabled(id)) return false;
    const changed = moveFocus(id);
    anchorId = id;
    if (changed) emit();
    return true;
  };

  const toggleSelect = (id: string, shiftKey = false): boolean => {
    if (disabled || selectionMode === 'none' || !existsEnabled(id)) return false;
    let changed = false;
    if (selectionMode === 'single') {
      changed = commitSelection(selectedIds[0] === id ? [] : [id]);
    } else if (shiftKey && anchorId) {
      changed = commitSelection(selectRange(anchorId, id));
    } else {
      const exists = selectedIds.includes(id);
      changed = commitSelection(
        exists ? selectedIds.filter((entry) => entry !== id) : [...selectedIds, id]
      );
      anchorId = id;
    }
    if (changed) emit();
    return changed;
  };

  const selectAll = (): boolean => {
    if (disabled || selectionMode !== 'multiple') return false;
    const changed = commitSelection(enabledIds());
    if (changed) emit();
    return changed;
  };

  const clearSelection = (): boolean => {
    if (disabled || selectionMode === 'none') return false;
    const changed = commitSelection([]);
    if (changed) emit();
    return changed;
  };

  const typeahead = (char: string): boolean => {
    if (disabled || !char || char.length !== 1) return false;
    const ts = nowFn();
    if (ts - lastTypeaheadAt > typeaheadTimeoutMs) {
      typeaheadBuffer = '';
    }
    lastTypeaheadAt = ts;
    typeaheadBuffer += char.toLowerCase();

    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return false;
    const startIdx = focusedId ? enabled.findIndex((item) => item.id === focusedId) : -1;
    for (let offset = 1; offset <= enabled.length; offset += 1) {
      const candidate = enabled[(startIdx + offset + enabled.length) % enabled.length];
      if (candidate && candidate.textValue.toLowerCase().startsWith(typeaheadBuffer)) {
        moveFocus(candidate.id);
        anchorId = candidate.id;
        emit();
        return true;
      }
    }
    return false;
  };

  const handleKey = (key: string, mods: MpGridListKeyModifiers = {}): boolean => {
    if (disabled) return false;

    if ((mods.ctrlKey || mods.metaKey) && key.toLowerCase() === 'a') {
      return selectAll();
    }

    if (key === 'ArrowDown') {
      const next = findAdjacentEnabled(focusedId, 1);
      if (!next) return false;
      moveFocus(next);
      if (mods.shiftKey && selectionMode === 'multiple' && anchorId) {
        commitSelection(selectRange(anchorId, next));
      } else {
        anchorId = next;
      }
      emit();
      return true;
    }

    if (key === 'ArrowUp') {
      const next = findAdjacentEnabled(focusedId, -1);
      if (!next) return false;
      moveFocus(next);
      if (mods.shiftKey && selectionMode === 'multiple' && anchorId) {
        commitSelection(selectRange(anchorId, next));
      } else {
        anchorId = next;
      }
      emit();
      return true;
    }

    if (key === 'PageDown') {
      const next = findAdjacentEnabled(focusedId, pageSize);
      if (!next) return false;
      moveFocus(next);
      anchorId = next;
      emit();
      return true;
    }

    if (key === 'PageUp') {
      const next = findAdjacentEnabled(focusedId, -pageSize);
      if (!next) return false;
      moveFocus(next);
      anchorId = next;
      emit();
      return true;
    }

    if (key === 'Home') {
      const first = enabledIds()[0];
      if (!first) return false;
      moveFocus(first);
      anchorId = first;
      emit();
      return true;
    }

    if (key === 'End') {
      const enabled = enabledIds();
      const last = enabled[enabled.length - 1];
      if (!last) return false;
      moveFocus(last);
      anchorId = last;
      emit();
      return true;
    }

    if (key === 'ArrowRight') {
      if (!focusedId) return false;
      if (!innerFocusActive) {
        innerFocusActive = true;
        emit();
      }
      return true;
    }

    if (key === 'ArrowLeft') {
      if (!innerFocusActive) return false;
      innerFocusActive = false;
      emit();
      return true;
    }

    if (key === 'Escape') {
      if (innerFocusActive) {
        innerFocusActive = false;
        emit();
        return true;
      }
      return clearSelection();
    }

    if (key === ' ' || key === 'Spacebar') {
      if (!focusedId || selectionMode === 'none') return false;
      toggleSelect(focusedId, Boolean(mods.shiftKey));
      return true;
    }

    if (key === 'Enter') {
      if (!focusedId) return false;
      if (selectionMode !== 'none') {
        toggleSelect(focusedId, Boolean(mods.shiftKey));
      }
      options.onActivate?.(focusedId);
      return true;
    }

    if (key.length === 1 && !mods.ctrlKey && !mods.metaKey) {
      return typeahead(key);
    }

    return false;
  };

  const setDisabled = (nextDisabled: boolean): boolean => {
    const coerced = Boolean(nextDisabled);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit();
    return true;
  };

  const subscribe = (listener: (snapshot: MpGridListSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    setItems,
    focusItem,
    toggleSelect,
    selectAll,
    clearSelection,
    typeahead,
    handleKey,
    setDisabled,
  };
}
