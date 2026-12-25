export type MpNavigationRailMode = 'compact' | 'medium' | 'expanded';
export type MpNavigationRailDirection = 'ltr' | 'rtl';

export interface MpNavigationRailItem {
  id: string;
  label: string;
  badgeCount?: number;
  disabled?: boolean;
}

export interface MpNavigationRailOptions {
  items: readonly MpNavigationRailItem[];
  defaultActiveId?: string | null;
  viewportWidthPx?: number;
  mediumBreakpointPx?: number;
  expandedBreakpointPx?: number;
  defaultExpanded?: boolean | null;
  direction?: MpNavigationRailDirection;
  onActiveChange?: (id: string) => void;
  onModeChange?: (mode: MpNavigationRailMode) => void;
}

export interface MpNavigationRailSnapshot {
  mode: MpNavigationRailMode;
  viewportWidthPx: number;
  showLabels: boolean;
  isBottomBar: boolean;
  activeId: string | null;
  focusedId: string | null;
  userExpanded: boolean | null;
  direction: MpNavigationRailDirection;
  items: MpNavigationRailItem[];
}

export interface MpNavigationRailModel {
  getSnapshot(): MpNavigationRailSnapshot;
  subscribe(listener: (snapshot: MpNavigationRailSnapshot) => void): () => void;
  select(id: string): boolean;
  setViewportWidth(widthPx: number): boolean;
  toggleExpanded(): boolean;
  setExpanded(expanded: boolean | null): boolean;
  setDirection(direction: MpNavigationRailDirection): boolean;
  handleKey(key: string): boolean;
}

function safeBreakpoint(raw: number | undefined, fallback: number): number {
  return raw !== undefined && Number.isFinite(raw) ? Math.max(0, raw) : fallback;
}

export function resolveMpNavigationRailMode(
  widthPx: number,
  mediumBreakpointPx = 600,
  expandedBreakpointPx = 1024
): MpNavigationRailMode {
  const safeW = Number.isFinite(widthPx) ? Math.max(0, widthPx) : 1280;
  const med = safeBreakpoint(mediumBreakpointPx, 600);
  const exp = Math.max(med, safeBreakpoint(expandedBreakpointPx, 1024));
  if (safeW < med) return 'compact';
  if (safeW < exp) return 'medium';
  return 'expanded';
}

/**
 * Pure zero-DOM ES2022 adaptive NavigationRail model safe for uni-app and
 * WeChat Mini-Program runtimes. Maps viewport width to `compact`/`medium`/`expanded`
 * breakpoints, preserves explicit user expand/collapse overrides across resizes,
 * and handles roving Arrow/Home/End/Enter/Space keyboard navigation (RTL-aware in compact mode).
 */
export function createMpNavigationRailModel(
  options: MpNavigationRailOptions
): MpNavigationRailModel {
  const items = options.items.slice();
  const mediumBp = safeBreakpoint(options.mediumBreakpointPx, 600);
  const expandedBp = Math.max(mediumBp, safeBreakpoint(options.expandedBreakpointPx, 1024));

  let viewportWidthPx =
    options.viewportWidthPx !== undefined && Number.isFinite(options.viewportWidthPx)
      ? Math.max(0, options.viewportWidthPx)
      : 1280;
  let userExpanded: boolean | null =
    options.defaultExpanded === undefined ? null : options.defaultExpanded;
  let direction: MpNavigationRailDirection = options.direction === 'rtl' ? 'rtl' : 'ltr';

  const firstEnabled = items.find((item) => !item.disabled)?.id ?? null;
  let activeId: string | null =
    options.defaultActiveId !== undefined ? options.defaultActiveId : firstEnabled;
  let focusedId: string | null = activeId ?? firstEnabled;

  const listeners = new Set<(snapshot: MpNavigationRailSnapshot) => void>();

  const computeMode = (): MpNavigationRailMode => {
    const raw = resolveMpNavigationRailMode(viewportWidthPx, mediumBp, expandedBp);
    if (raw === 'compact') return 'compact';
    if (userExpanded === true) return 'expanded';
    if (userExpanded === false) return 'medium';
    return raw;
  };

  const getSnapshot = (): MpNavigationRailSnapshot => {
    const mode = computeMode();
    return {
      mode,
      viewportWidthPx,
      showLabels: mode !== 'medium',
      isBottomBar: mode === 'compact',
      activeId,
      focusedId: focusedId ?? activeId,
      userExpanded,
      direction,
      items: items.slice(),
    };
  };

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of listeners) {
      listener(snap);
    }
  };

  const select = (id: string): boolean => {
    const hit = items.find((item) => item.id === id);
    if (!hit || hit.disabled) return false;
    const changed = hit.id !== activeId || hit.id !== focusedId;
    const activeChanged = hit.id !== activeId;
    activeId = hit.id;
    focusedId = hit.id;
    if (activeChanged) {
      options.onActiveChange?.(hit.id);
    }
    if (changed) {
      emit();
    }
    return activeChanged;
  };

  const setViewportWidth = (widthPx: number): boolean => {
    if (!Number.isFinite(widthPx)) return false;
    const nextWidth = Math.max(0, widthPx);
    if (nextWidth === viewportWidthPx) return false;
    const prevMode = computeMode();
    viewportWidthPx = nextWidth;
    const nextMode = computeMode();
    if (nextMode !== prevMode) {
      options.onModeChange?.(nextMode);
    }
    emit();
    return true;
  };

  const toggleExpanded = (): boolean => {
    const prevMode = computeMode();
    if (prevMode === 'compact') return false;
    userExpanded = prevMode !== 'expanded';
    const nextMode = computeMode();
    if (nextMode !== prevMode) {
      options.onModeChange?.(nextMode);
    }
    emit();
    return true;
  };

  const setExpanded = (expanded: boolean | null): boolean => {
    if (expanded === userExpanded) return false;
    const prevMode = computeMode();
    userExpanded = expanded;
    const nextMode = computeMode();
    if (nextMode !== prevMode) {
      options.onModeChange?.(nextMode);
    }
    emit();
    return true;
  };

  const setDirection = (next: MpNavigationRailDirection): boolean => {
    const normalized: MpNavigationRailDirection = next === 'rtl' ? 'rtl' : 'ltr';
    if (normalized === direction) return false;
    direction = normalized;
    emit();
    return true;
  };

  const handleKey = (key: string): boolean => {
    const enabled = items.filter((item) => !item.disabled);
    if (enabled.length === 0) return false;
    const anchor = focusedId ?? activeId ?? enabled[0]!.id;
    const idx = Math.max(
      0,
      enabled.findIndex((item) => item.id === anchor)
    );
    const mode = computeMode();

    let nextFocused: string | null = null;
    if (key === 'ArrowDown') {
      nextFocused = enabled[(idx + 1) % enabled.length]!.id;
    } else if (key === 'ArrowUp') {
      nextFocused = enabled[(idx - 1 + enabled.length) % enabled.length]!.id;
    } else if (key === 'ArrowRight') {
      const step = mode === 'compact' && direction === 'rtl' ? -1 : 1;
      nextFocused = enabled[(idx + step + enabled.length) % enabled.length]!.id;
    } else if (key === 'ArrowLeft') {
      const step = mode === 'compact' && direction === 'rtl' ? 1 : -1;
      nextFocused = enabled[(idx + step + enabled.length) % enabled.length]!.id;
    } else if (key === 'Home') {
      nextFocused = enabled[0]!.id;
    } else if (key === 'End') {
      nextFocused = enabled[enabled.length - 1]!.id;
    } else if (key === 'Enter' || key === ' ') {
      const target = enabled[idx]!.id;
      const activeChanged = target !== activeId;
      activeId = target;
      focusedId = target;
      if (activeChanged) {
        options.onActiveChange?.(target);
      }
      emit();
      return true;
    } else {
      return false;
    }

    if (nextFocused !== focusedId) {
      focusedId = nextFocused;
      emit();
    }
    return true;
  };

  const subscribe = (listener: (snapshot: MpNavigationRailSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    select,
    setViewportWidth,
    toggleExpanded,
    setExpanded,
    setDirection,
    handleKey,
  };
}
