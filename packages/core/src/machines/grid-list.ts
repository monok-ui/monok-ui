/**
 * Zero-DOM ES2022 GridList state machine benchmarked against React Aria `GridList`.
 * Supports interactive row children (`keyboardNavigationBehavior: 'arrow' | 'tab'`),
 * `selectionMode: 'none' | 'single' | 'multiple'`, Shift+Arrow range selection,
 * Ctrl/Cmd+A select-all, disabled skipping, wrap-around typeahead, and stale ID pruning.
 */

export interface GridListItem {
  id: string;
  textValue: string;
  disabled?: boolean;
}

export type GridListSelectionMode = 'none' | 'single' | 'multiple';
export type GridListKeyboardBehavior = 'arrow' | 'tab';

export interface GridListProps {
  items: readonly GridListItem[];
  selectionMode?: GridListSelectionMode;
  keyboardNavigationBehavior?: GridListKeyboardBehavior;
  defaultSelectedIds?: readonly string[];
  selectedIds?: readonly string[];
  disabled?: boolean;
  pageSize?: number;
  typeaheadTimeoutMs?: number;
  now?: () => number;
  onSelectionChange?: (selectedIds: string[]) => void;
  onFocusChange?: (focusedId: string | null) => void;
  onActivate?: (id: string) => void;
}

export interface GridListState {
  items: readonly GridListItem[];
  focusedId: string | null;
  anchorId: string | null;
  selectedIds: string[];
  innerFocusActive: boolean;
  selectionMode: GridListSelectionMode;
  keyboardNavigationBehavior: GridListKeyboardBehavior;
  disabled: boolean;
}

export type GridListEvent =
  | { type: 'FOCUS_ITEM'; id: string }
  | { type: 'SET_ITEMS'; items: readonly GridListItem[] }
  | { type: 'TOGGLE_SELECT'; id: string; shiftKey?: boolean }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'TYPEAHEAD'; char: string }
  | {
      type: 'KEY_DOWN';
      key: string;
      shiftKey?: boolean;
      ctrlKey?: boolean;
      metaKey?: boolean;
    };

export function createGridListMachine(initialProps: GridListProps) {
  let props: GridListProps = { ...initialProps };
  let items: GridListItem[] = initialProps.items.map((item) => ({ ...item }));
  const selectionMode: () => GridListSelectionMode = () => props.selectionMode ?? 'none';
  const kbBehavior: () => GridListKeyboardBehavior = () => props.keyboardNavigationBehavior ?? 'arrow';
  const nowFn = () => (props.now ? props.now() : Date.now());

  const validEnabledIds = () => items.filter((item) => !item.disabled).map((item) => item.id);
  const idExists = (id: string | null) => id !== null && items.some((item) => item.id === id);
  const isItemDisabled = (id: string) => Boolean(items.find((item) => item.id === id)?.disabled);

  let internalSelected: string[] = sanitizeSelection(props.defaultSelectedIds ?? []);
  let focusedId: string | null = validEnabledIds()[0] ?? null;
  let anchorId: string | null = focusedId;
  let innerFocusActive = false;
  let typeaheadBuffer = '';
  let lastTypeaheadAt = 0;

  const listeners = new Set<(state: GridListState) => void>();

  function sanitizeSelection(raw: readonly string[]): string[] {
    const mode = selectionMode();
    if (mode === 'none') return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of raw) {
      if (seen.has(id)) continue;
      if (!idExists(id) || isItemDisabled(id)) continue;
      seen.add(id);
      out.push(id);
      if (mode === 'single') break;
    }
    return out;
  }

  function getSelectedIds(): string[] {
    if (props.selectedIds !== undefined) {
      return sanitizeSelection(props.selectedIds);
    }
    return sanitizeSelection(internalSelected);
  }

  function getState(): GridListState {
    return {
      items: items.map((item) => ({ ...item })),
      focusedId,
      anchorId,
      selectedIds: getSelectedIds(),
      innerFocusActive,
      selectionMode: selectionMode(),
      keyboardNavigationBehavior: kbBehavior(),
      disabled: Boolean(props.disabled),
    };
  }

  function emit(): void {
    const snap = getState();
    for (const listener of listeners) {
      listener(snap);
    }
  }

  function commitSelection(nextRaw: readonly string[]): void {
    const next = sanitizeSelection(nextRaw);
    if (props.selectedIds === undefined) {
      internalSelected = next;
    }
    props.onSelectionChange?.(next);
  }

  function moveFocus(nextId: string | null): void {
    if (nextId !== focusedId) {
      focusedId = nextId;
      innerFocusActive = false;
      props.onFocusChange?.(nextId);
    }
  }

  function findAdjacentEnabled(fromId: string | null, delta: number): string | null {
    const enabled = validEnabledIds();
    if (enabled.length === 0) return null;
    if (!fromId) return (delta >= 0 ? enabled[0] : enabled[enabled.length - 1]) ?? null;
    const currentIdx = enabled.indexOf(fromId);
    if (currentIdx === -1) return enabled[0] ?? null;
    const nextIdx = Math.max(0, Math.min(enabled.length - 1, currentIdx + delta));
    return enabled[nextIdx] ?? null;
  }

  function selectRange(fromId: string, toId: string): string[] {
    const enabled = validEnabledIds();
    const a = enabled.indexOf(fromId);
    const b = enabled.indexOf(toId);
    if (a === -1 || b === -1) return [toId];
    const start = Math.min(a, b);
    const end = Math.max(a, b);
    return enabled.filter((_, idx) => idx >= start && idx <= end);
  }

  function send(event: GridListEvent): GridListState {
    if (event.type === 'SET_ITEMS') {
      items = event.items.map((item) => ({ ...item }));
      const nextSelected = sanitizeSelection(internalSelected);
      internalSelected = nextSelected;
      if (!idExists(focusedId) || (focusedId !== null && isItemDisabled(focusedId))) {
        focusedId = validEnabledIds()[0] ?? null;
        innerFocusActive = false;
      }
      if (!idExists(anchorId) || (anchorId !== null && isItemDisabled(anchorId))) {
        anchorId = focusedId;
      }
      emit();
      return getState();
    }

    if (props.disabled) return getState();

    switch (event.type) {
      case 'FOCUS_ITEM': {
        if (!idExists(event.id) || isItemDisabled(event.id)) return getState();
        moveFocus(event.id);
        anchorId = event.id;
        emit();
        return getState();
      }
      case 'TOGGLE_SELECT': {
        const mode = selectionMode();
        if (mode === 'none' || !idExists(event.id) || isItemDisabled(event.id)) {
          return getState();
        }
        if (mode === 'single') {
          const current = getSelectedIds();
          commitSelection(current[0] === event.id ? [] : [event.id]);
        } else if (event.shiftKey && anchorId) {
          commitSelection(selectRange(anchorId, event.id));
        } else {
          const current = getSelectedIds();
          const exists = current.includes(event.id);
          commitSelection(
            exists ? current.filter((id) => id !== event.id) : [...current, event.id]
          );
          anchorId = event.id;
        }
        emit();
        return getState();
      }
      case 'SELECT_ALL': {
        if (selectionMode() !== 'multiple') return getState();
        commitSelection(validEnabledIds());
        emit();
        return getState();
      }
      case 'CLEAR_SELECTION': {
        if (selectionMode() === 'none') return getState();
        commitSelection([]);
        emit();
        return getState();
      }
      case 'TYPEAHEAD': {
        if (!event.char || event.char.length !== 1) return getState();
        const timeoutMs =
          props.typeaheadTimeoutMs !== undefined && Number.isFinite(props.typeaheadTimeoutMs) && props.typeaheadTimeoutMs > 0
            ? props.typeaheadTimeoutMs
            : 600;
        const ts = nowFn();
        if (ts - lastTypeaheadAt > timeoutMs) {
          typeaheadBuffer = '';
        }
        lastTypeaheadAt = ts;
        typeaheadBuffer += event.char.toLowerCase();

        const enabled = items.filter((item) => !item.disabled);
        if (enabled.length === 0) return getState();
        const startIdx = focusedId ? enabled.findIndex((item) => item.id === focusedId) : -1;
        for (let offset = 1; offset <= enabled.length; offset += 1) {
          const candidate = enabled[(startIdx + offset + enabled.length) % enabled.length];
          if (candidate && candidate.textValue.toLowerCase().startsWith(typeaheadBuffer)) {
            moveFocus(candidate.id);
            anchorId = candidate.id;
            emit();
            break;
          }
        }
        return getState();
      }
      case 'KEY_DOWN': {
        const pageSize =
          props.pageSize !== undefined && Number.isFinite(props.pageSize) && props.pageSize > 0
            ? Math.floor(props.pageSize)
            : 5;

        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
          return send({ type: 'SELECT_ALL' });
        }

        switch (event.key) {
          case 'ArrowDown': {
            const next = findAdjacentEnabled(focusedId, 1);
            if (!next) return getState();
            moveFocus(next);
            if (event.shiftKey && selectionMode() === 'multiple' && anchorId) {
              commitSelection(selectRange(anchorId, next));
            } else {
              anchorId = next;
            }
            emit();
            return getState();
          }
          case 'ArrowUp': {
            const next = findAdjacentEnabled(focusedId, -1);
            if (!next) return getState();
            moveFocus(next);
            if (event.shiftKey && selectionMode() === 'multiple' && anchorId) {
              commitSelection(selectRange(anchorId, next));
            } else {
              anchorId = next;
            }
            emit();
            return getState();
          }
          case 'PageDown': {
            const next = findAdjacentEnabled(focusedId, pageSize);
            if (!next) return getState();
            moveFocus(next);
            anchorId = next;
            emit();
            return getState();
          }
          case 'PageUp': {
            const next = findAdjacentEnabled(focusedId, -pageSize);
            if (!next) return getState();
            moveFocus(next);
            anchorId = next;
            emit();
            return getState();
          }
          case 'Home': {
            const first = validEnabledIds()[0];
            if (!first) return getState();
            moveFocus(first);
            anchorId = first;
            emit();
            return getState();
          }
          case 'End': {
            const enabled = validEnabledIds();
            const last = enabled[enabled.length - 1];
            if (!last) return getState();
            moveFocus(last);
            anchorId = last;
            emit();
            return getState();
          }
          case 'ArrowRight': {
            if (kbBehavior() === 'arrow' && focusedId) {
              innerFocusActive = true;
              emit();
            }
            return getState();
          }
          case 'ArrowLeft': {
            if (kbBehavior() === 'arrow' && innerFocusActive) {
              innerFocusActive = false;
              emit();
            }
            return getState();
          }
          case 'Escape': {
            if (innerFocusActive) {
              innerFocusActive = false;
              emit();
              return getState();
            }
            return send({ type: 'CLEAR_SELECTION' });
          }
          case ' ':
          case 'Spacebar': {
            if (focusedId && selectionMode() !== 'none') {
              return send({ type: 'TOGGLE_SELECT', id: focusedId, shiftKey: event.shiftKey });
            }
            return getState();
          }
          case 'Enter': {
            if (!focusedId) return getState();
            if (selectionMode() !== 'none') {
              send({ type: 'TOGGLE_SELECT', id: focusedId, shiftKey: event.shiftKey });
            }
            props.onActivate?.(focusedId);
            return getState();
          }
          default: {
            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
              return send({ type: 'TYPEAHEAD', char: event.key });
            }
            return getState();
          }
        }
      }
    }
  }

  function patchProps(next: Partial<GridListProps>): GridListState {
    props = { ...props, ...next };
    if (next.items) {
      return send({ type: 'SET_ITEMS', items: next.items });
    }
    emit();
    return getState();
  }

  function getItemProps(id: string) {
    const state = getState();
    const item = items.find((entry) => entry.id === id);
    const disabled = Boolean(item?.disabled) || state.disabled;
    const selected = state.selectedIds.includes(id);
    const focused = state.focusedId === id;
    return {
      role: 'row' as const,
      tabIndex: disabled ? -1 : focused ? 0 : -1,
      'aria-selected': state.selectionMode === 'none' ? undefined : selected,
      'aria-disabled': disabled || undefined,
      'data-focused': focused ? 'true' : undefined,
      'data-selected': selected ? 'true' : undefined,
      'data-inner-focus': focused && state.innerFocusActive ? 'true' : undefined,
    };
  }

  function subscribe(listener: (state: GridListState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    getState,
    send,
    patchProps,
    getItemProps,
    subscribe,
  };
}
