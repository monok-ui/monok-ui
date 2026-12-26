/**
 * Zero-DOM ES2022 ref-counted scroll-lock lease manager preventing nested overlays
 * (e.g. a Popover inside a Dialog) from prematurely unlocking document scroll.
 */

export interface ScrollLockSnapshot {
  readonly isLocked: boolean;
  readonly activeTags: readonly string[];
  readonly leaseCount: number;
}

export interface ScrollLockManager {
  acquire(tag: string): ScrollLockSnapshot;
  release(tag: string): ScrollLockSnapshot;
  releaseAll(): ScrollLockSnapshot;
  getSnapshot(): ScrollLockSnapshot;
  subscribe(listener: (snapshot: ScrollLockSnapshot) => void): () => void;
}

export function createScrollLockManager(
  onLockChange?: (locked: boolean) => void
): ScrollLockManager {
  const tags = new Set<string>();
  const listeners = new Set<(snapshot: ScrollLockSnapshot) => void>();
  let cachedTags: readonly string[] = [];
  let cachedKey = '';

  const normalize = (raw: string): string => raw.trim() || 'default';

  const project = (): ScrollLockSnapshot => {
    const key = Array.from(tags).sort().join('\0');
    if (key !== cachedKey) {
      cachedKey = key;
      cachedTags = key ? key.split('\0') : [];
    }
    return {
      isLocked: cachedTags.length > 0,
      activeTags: cachedTags,
      leaseCount: cachedTags.length,
    };
  };

  const emit = (wasLocked: boolean) => {
    const snap = project();
    if (snap.isLocked !== wasLocked) onLockChange?.(snap.isLocked);
    for (const l of listeners) l(snap);
    return snap;
  };

  return {
    acquire(tag: string): ScrollLockSnapshot {
      const key = normalize(tag);
      if (tags.has(key)) return project();
      const wasLocked = tags.size > 0;
      tags.add(key);
      return emit(wasLocked);
    },
    release(tag: string): ScrollLockSnapshot {
      const key = normalize(tag);
      if (!tags.has(key)) return project();
      const wasLocked = tags.size > 0;
      tags.delete(key);
      return emit(wasLocked);
    },
    releaseAll(): ScrollLockSnapshot {
      if (tags.size === 0) return project();
      tags.clear();
      return emit(true);
    },
    getSnapshot: project,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
