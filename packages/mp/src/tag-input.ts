export interface MpTagInputSnapshot {
  tags: string[];
  count: number;
  maxTags: number | null;
  atLimit: boolean;
}

export interface MpTagInputOptions {
  initialTags?: readonly string[];
  maxTags?: number | null;
  allowDuplicates?: boolean;
  delimiters?: readonly string[];
  onChange?: (snapshot: MpTagInputSnapshot) => void;
}

export interface MpTagInputModel {
  readonly tags: string[];
  readonly count: number;
  readonly maxTags: number | null;
  readonly atLimit: boolean;
  getSnapshot(): MpTagInputSnapshot;
  subscribe(listener: (snapshot: MpTagInputSnapshot) => void): () => void;
  add(raw: string): boolean;
  addMany(text: string): string[];
  remove(tag: string): boolean;
  removeLast(): string | null;
  clear(): boolean;
}

function normalizeMaxTags(raw: number | null | undefined): number | null {
  if (raw === null || raw === undefined || !Number.isFinite(raw)) return null;
  return Math.max(0, Math.trunc(raw));
}

function escapeRegExp(source: string): string {
  return source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitTokens(text: string, delimiters: readonly string[]): string[] {
  const escaped = delimiters.filter((d) => d.length > 0).map(escapeRegExp);
  const pattern =
    escaped.length > 0 ? new RegExp(`(?:${escaped.join('|')}|\\r?\\n)+`) : /\r?\n+/;
  return text
    .split(pattern)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Pure zero-DOM ES2022 tag-input state model for uni-app & Mini-Programs.
 * Supports case-insensitive deduplication, delimiter splitting for paste/bulk
 * entry, optional `maxTags` enforcement, `removeLast()`, `clear()`, and
 * subscriber notifications.
 */
export function createMpTagInputModel(options: MpTagInputOptions = {}): MpTagInputModel {
  const allowDuplicates = Boolean(options.allowDuplicates);
  const maxTags = normalizeMaxTags(options.maxTags);
  const delimiters = options.delimiters ?? [',', ';'];
  let tags: string[] = [];
  const listeners = new Set<(snapshot: MpTagInputSnapshot) => void>();

  const buildSnapshot = (): MpTagInputSnapshot => ({
    tags: [...tags],
    count: tags.length,
    maxTags,
    atLimit: maxTags !== null && tags.length >= maxTags,
  });

  const notify = (): void => {
    const snapshot = buildSnapshot();
    options.onChange?.(snapshot);
    for (const listener of Array.from(listeners)) {
      listener(snapshot);
    }
  };

  const insertTokens = (candidates: readonly string[]): string[] => {
    const seen = new Set(tags.map((item) => item.toLowerCase()));
    const added: string[] = [];

    for (const raw of candidates) {
      if (maxTags !== null && tags.length >= maxTags) break;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!allowDuplicates && seen.has(key)) continue;
      tags.push(trimmed);
      seen.add(key);
      added.push(trimmed);
    }

    return added;
  };

  if (options.initialTags && options.initialTags.length > 0) {
    insertTokens(options.initialTags);
  }

  return {
    get tags() {
      return [...tags];
    },
    get count() {
      return tags.length;
    },
    get maxTags() {
      return maxTags;
    },
    get atLimit() {
      return maxTags !== null && tags.length >= maxTags;
    },

    getSnapshot: buildSnapshot,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    add(raw) {
      if (typeof raw !== 'string') return false;
      const added = insertTokens([raw]);
      if (added.length === 0) return false;
      notify();
      return true;
    },

    addMany(text) {
      if (typeof text !== 'string' || text.length === 0) return [];
      const added = insertTokens(splitTokens(text, delimiters));
      if (added.length > 0) {
        notify();
      }
      return added;
    },

    remove(tag) {
      if (typeof tag !== 'string') return false;
      const needle = tag.trim().toLowerCase();
      if (!needle) return false;
      const idx = tags.findIndex((item) => item.toLowerCase() === needle);
      if (idx < 0) return false;
      tags.splice(idx, 1);
      notify();
      return true;
    },

    removeLast() {
      if (tags.length === 0) return null;
      const removed = tags.pop() ?? null;
      if (removed !== null) {
        notify();
      }
      return removed;
    },

    clear() {
      if (tags.length === 0) return false;
      tags = [];
      notify();
      return true;
    },
  };
}
