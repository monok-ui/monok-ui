export interface IndexBarSection<T = unknown> {
  key: string;
  label?: string;
  items: readonly T[];
}

export interface IndexBarAnchor {
  key: string;
  label: string;
  index: number;
  count: number;
  scrollId: string;
}

export interface IndexBarSnapshot {
  anchors: IndexBarAnchor[];
  activeKey: string | null;
  activeIndex: number;
  activeScrollId: string | null;
  isDragging: boolean;
}

export interface IndexBarOptions {
  /** Prefix used to derive deterministic `scroll-into-view` IDs for mini-program `<scroll-view>`. */
  idPrefix?: string;
  initialKey?: string | null;
  onActiveChange?: (key: string, index: number) => void;
}

export interface IndexBarModel<T = unknown> {
  getSnapshot(): IndexBarSnapshot;
  subscribe(listener: (snapshot: IndexBarSnapshot) => void): () => void;
  setSections(sections: readonly IndexBarSection<T>[]): void;
  jumpTo(key: string): boolean;
  jumpToIndex(index: number): boolean;
  jumpByRatio(ratio: number): boolean;
  step(delta: number): boolean;
  setDragging(dragging: boolean): void;
  syncFromScrollTop(scrollTop: number, offsets: readonly number[]): boolean;
}

function sanitizeIdSegment(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.length > 0 ? cleaned : 'sec';
}

/**
 * Pure, zero-DOM alphabetical/section jump controller for uni-app, Mini-Programs,
 * React Native, and Web `IndexBar` lists (inspired by Wot Design Uni `wd-index-bar`).
 * Uses deterministic `scrollId` values (`<idPrefix>-<key>`) safe for SSR and `<scroll-view>`.
 */
export function createIndexBarModel<T = unknown>(
  initialSections: readonly IndexBarSection<T>[] = [],
  options: IndexBarOptions = {}
): IndexBarModel<T> {
  const idPrefix = sanitizeIdSegment(options.idPrefix ?? 'mk-index');
  const listeners = new Set<(snapshot: IndexBarSnapshot) => void>();

  let anchors: IndexBarAnchor[] = [];
  let activeKey: string | null = null;
  let isDragging = false;

  const buildAnchors = (sections: readonly IndexBarSection<T>[]): IndexBarAnchor[] =>
    sections.map((section, index) => ({
      key: section.key,
      label: section.label ?? section.key,
      index,
      count: section.items.length,
      scrollId: `${idPrefix}-${sanitizeIdSegment(section.key)}-${index}`,
    }));

  const getActiveIndex = (): number => {
    if (!activeKey) return -1;
    return anchors.findIndex((a) => a.key === activeKey);
  };

  const getSnapshot = (): IndexBarSnapshot => {
    const activeIndex = getActiveIndex();
    const activeAnchor = activeIndex >= 0 ? anchors[activeIndex] : undefined;
    return {
      anchors: anchors.slice(),
      activeKey: activeAnchor?.key ?? null,
      activeIndex,
      activeScrollId: activeAnchor?.scrollId ?? null,
      isDragging,
    };
  };

  const notify = () => {
    const snapshot = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const commitActive = (index: number, emitCallback: boolean): boolean => {
    const target = anchors[index];
    if (!target) return false;
    if (target.key === activeKey) return false;
    activeKey = target.key;
    notify();
    if (emitCallback) {
      options.onActiveChange?.(target.key, target.index);
    }
    return true;
  };

  anchors = buildAnchors(initialSections);
  if (options.initialKey && anchors.some((a) => a.key === options.initialKey)) {
    activeKey = options.initialKey;
  } else {
    activeKey = anchors[0]?.key ?? null;
  }

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setSections(sections) {
      anchors = buildAnchors(sections);
      if (anchors.length === 0) {
        activeKey = null;
      } else if (!activeKey || !anchors.some((a) => a.key === activeKey)) {
        activeKey = anchors[0]!.key;
      }
      notify();
    },
    jumpTo(key) {
      const idx = anchors.findIndex((a) => a.key === key);
      if (idx < 0) return false;
      return commitActive(idx, true);
    },
    jumpToIndex(index) {
      if (anchors.length === 0) return false;
      const clamped = Math.max(0, Math.min(anchors.length - 1, Math.floor(index)));
      return commitActive(clamped, true);
    },
    jumpByRatio(ratio) {
      if (anchors.length === 0 || !Number.isFinite(ratio)) return false;
      const clamped = Math.max(0, Math.min(1, ratio));
      const idx = Math.min(anchors.length - 1, Math.floor(clamped * anchors.length));
      return commitActive(idx, true);
    },
    step(delta) {
      if (anchors.length === 0 || !Number.isFinite(delta) || delta === 0) return false;
      const current = getActiveIndex();
      const base = current < 0 ? 0 : current;
      const next = Math.max(0, Math.min(anchors.length - 1, base + Math.trunc(delta)));
      return commitActive(next, true);
    },
    setDragging(dragging) {
      if (isDragging === dragging) return;
      isDragging = dragging;
      notify();
    },
    syncFromScrollTop(scrollTop, offsets) {
      if (anchors.length === 0 || offsets.length === 0) return false;
      const count = Math.min(anchors.length, offsets.length);
      let resolved = 0;
      for (let i = 0; i < count; i++) {
        const offset = offsets[i];
        if (offset !== undefined && scrollTop >= offset) {
          resolved = i;
        }
      }
      return commitActive(resolved, true);
    },
  };
}
