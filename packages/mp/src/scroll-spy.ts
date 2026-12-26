export interface MpScrollSpySection {
  id: string;
  top: number;
}

export interface MpScrollSpyComputeOptions {
  sections: readonly MpScrollSpySection[];
  scrollTop: number;
  offsetPx?: number;
  viewportHeight?: number;
  scrollHeight?: number;
  bottomThresholdPx?: number;
}

export interface MpScrollSpyOptions {
  sections?: readonly MpScrollSpySection[];
  defaultScrollTop?: number;
  offsetPx?: number;
  viewportHeight?: number;
  scrollHeight?: number;
  onActiveChange?: (activeId: string | null) => void;
}

export interface MpScrollSpySnapshot {
  sections: readonly MpScrollSpySection[];
  activeId: string | null;
  scrollTop: number;
  offsetPx: number;
  viewportHeight: number;
  scrollHeight: number;
}

export interface MpScrollSpyModel {
  getSnapshot(): MpScrollSpySnapshot;
  subscribe(listener: (snapshot: MpScrollSpySnapshot) => void): () => void;
  setScrollTop(next: number): boolean;
  setViewport(viewportHeight: number, scrollHeight: number): boolean;
  setOffsetPx(next: number): boolean;
  setSections(sections: readonly MpScrollSpySection[]): boolean;
  reset(): boolean;
}

function safeNonNegative(raw: number | undefined, fallback = 0): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return fallback;
  return raw;
}

function sanitizeSections(sections: readonly MpScrollSpySection[] | undefined): MpScrollSpySection[] {
  if (!sections) return [];
  const valid: MpScrollSpySection[] = [];
  for (const sec of sections) {
    if (typeof sec.id === 'string' && sec.id.trim().length > 0 && Number.isFinite(sec.top)) {
      valid.push({ id: sec.id.trim(), top: sec.top });
    }
  }
  valid.sort((a, b) => a.top - b.top);
  return valid;
}

/**
 * Pure zero-DOM ES2022 ScrollSpy active section resolver safe for uni-app and
 * WeChat Mini-Program runtimes. Performs bottom-snap activation for short
 * trailing sections when viewportHeight and scrollHeight are provided.
 */
export function computeMpScrollSpyActive(options: MpScrollSpyComputeOptions): string | null {
  const ordered = sanitizeSections(options.sections);
  if (ordered.length === 0) return null;

  const scrollTop = safeNonNegative(options.scrollTop, 0);
  const offsetPx = safeNonNegative(options.offsetPx, 80);
  const viewportHeight = safeNonNegative(options.viewportHeight, 0);
  const scrollHeight = safeNonNegative(options.scrollHeight, 0);
  const bottomThresholdPx = safeNonNegative(options.bottomThresholdPx, 1);

  if (
    viewportHeight > 0 &&
    scrollHeight > 0 &&
    scrollTop + viewportHeight >= scrollHeight - bottomThresholdPx
  ) {
    return ordered[ordered.length - 1]!.id;
  }

  const threshold = scrollTop + offsetPx;
  let active = ordered[0]!.id;
  for (const sec of ordered) {
    if (sec.top <= threshold) {
      active = sec.id;
    } else {
      break;
    }
  }
  return active;
}

/**
 * Pure zero-DOM ES2022 ScrollSpy controller with subscription notifications.
 */
export function createMpScrollSpyModel(options: MpScrollSpyOptions = {}): MpScrollSpyModel {
  let sections = sanitizeSections(options.sections);
  const initialScrollTop = safeNonNegative(options.defaultScrollTop, 0);
  let scrollTop = initialScrollTop;
  let offsetPx = safeNonNegative(options.offsetPx, 80);
  let viewportHeight = safeNonNegative(options.viewportHeight, 0);
  let scrollHeight = safeNonNegative(options.scrollHeight, 0);
  let activeId = computeMpScrollSpyActive({
    sections,
    scrollTop,
    offsetPx,
    viewportHeight,
    scrollHeight,
  });
  const listeners = new Set<(snapshot: MpScrollSpySnapshot) => void>();

  const getSnapshot = (): MpScrollSpySnapshot => ({
    sections: sections.map((s) => ({ ...s })),
    activeId,
    scrollTop,
    offsetPx,
    viewportHeight,
    scrollHeight,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  const recompute = (): void => {
    const nextActive = computeMpScrollSpyActive({
      sections,
      scrollTop,
      offsetPx,
      viewportHeight,
      scrollHeight,
    });
    if (nextActive !== activeId) {
      activeId = nextActive;
      options.onActiveChange?.(activeId);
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
    setScrollTop(next) {
      if (!Number.isFinite(next)) return false;
      const clamped = Math.max(0, next);
      if (clamped === scrollTop) return false;
      scrollTop = clamped;
      recompute();
      emit();
      return true;
    },
    setViewport(nextViewportHeight, nextScrollHeight) {
      if (!Number.isFinite(nextViewportHeight) || !Number.isFinite(nextScrollHeight)) return false;
      const vp = Math.max(0, nextViewportHeight);
      const sh = Math.max(0, nextScrollHeight);
      if (vp === viewportHeight && sh === scrollHeight) return false;
      viewportHeight = vp;
      scrollHeight = sh;
      recompute();
      emit();
      return true;
    },
    setOffsetPx(next) {
      if (!Number.isFinite(next)) return false;
      const normalized = Math.max(0, next);
      if (normalized === offsetPx) return false;
      offsetPx = normalized;
      recompute();
      emit();
      return true;
    },
    setSections(nextSections) {
      sections = sanitizeSections(nextSections);
      recompute();
      emit();
      return true;
    },
    reset() {
      const prevActive = activeId;
      const changed =
        scrollTop !== initialScrollTop || prevActive !== computeMpScrollSpyActive({
          sections,
          scrollTop: initialScrollTop,
          offsetPx,
          viewportHeight,
          scrollHeight,
        });
      scrollTop = initialScrollTop;
      recompute();
      if (changed) {
        emit();
      }
      return changed;
    },
  };
}
