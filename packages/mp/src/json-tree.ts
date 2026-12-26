export type MpJsonTreeNodeKind =
  | 'object'
  | 'array'
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
  | 'circular'
  | 'truncated';

export interface MpJsonTreeFlatNode {
  readonly path: string;
  readonly key: string;
  readonly depth: number;
  readonly kind: MpJsonTreeNodeKind;
  readonly summary: string;
  readonly expandable: boolean;
  readonly expanded: boolean;
}

export interface MpJsonTreeOptions {
  data: unknown;
  defaultExpandedPaths?: readonly string[];
  maxDepth?: number;
  onExpandedChange?: (expandedPaths: readonly string[]) => void;
}

export interface MpJsonTreeSnapshot {
  expandedPaths: readonly string[];
  visibleNodes: readonly MpJsonTreeFlatNode[];
  maxDepth: number;
}

export interface MpJsonTreeModel {
  getSnapshot(): MpJsonTreeSnapshot;
  subscribe(listener: (snapshot: MpJsonTreeSnapshot) => void): () => void;
  toggle(path: string): readonly string[];
  expandAll(): readonly string[];
  collapseAll(): readonly string[];
  setData(nextData: unknown): void;
  setMaxDepth(nextMaxDepth: number): boolean;
}

function normalizeMaxDepth(raw: number | undefined): number {
  if (raw === undefined || !Number.isFinite(raw) || raw < 0) return 6;
  return Math.floor(raw);
}

function classifyValue(val: unknown): {
  kind: MpJsonTreeNodeKind;
  summary: string;
  expandable: boolean;
} {
  if (val === null) return { kind: 'null', summary: 'null', expandable: false };
  if (Array.isArray(val)) {
    return { kind: 'array', summary: `Array(${val.length})`, expandable: val.length > 0 };
  }
  const type = typeof val;
  if (type === 'object') {
    const count = Object.keys(val as Record<string, unknown>).length;
    return { kind: 'object', summary: `{${count}}`, expandable: count > 0 };
  }
  if (type === 'string') return { kind: 'string', summary: JSON.stringify(val), expandable: false };
  if (type === 'number') return { kind: 'number', summary: String(val), expandable: false };
  if (type === 'boolean') return { kind: 'boolean', summary: String(val), expandable: false };
  return { kind: 'string', summary: String(val), expandable: false };
}

function flattenJsonTree(
  root: unknown,
  expandedSet: ReadonlySet<string>,
  maxDepth: number,
  expandAllMode: boolean
): readonly MpJsonTreeFlatNode[] {
  const out: MpJsonTreeFlatNode[] = [];
  const seen = new WeakSet<object>();

  const walk = (value: unknown, path: string, key: string, depth: number): void => {
    if (value !== null && typeof value === 'object') {
      if (seen.has(value)) {
        out.push({
          path,
          key,
          depth,
          kind: 'circular',
          summary: '[Circular]',
          expandable: false,
          expanded: false,
        });
        return;
      }
      if (depth > maxDepth) {
        out.push({
          path,
          key,
          depth,
          kind: 'truncated',
          summary: '[MaxDepth]',
          expandable: false,
          expanded: false,
        });
        return;
      }

      const meta = classifyValue(value);
      const expanded = meta.expandable && (expandAllMode || expandedSet.has(path));
      out.push({
        path,
        key,
        depth,
        kind: meta.kind,
        summary: meta.summary,
        expandable: meta.expandable,
        expanded,
      });

      if (!expanded) return;

      seen.add(value);
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
          walk(value[i], `${path}[${i}]`, String(i), depth + 1);
        }
      } else {
        for (const [entryKey, entryVal] of Object.entries(value as Record<string, unknown>)) {
          walk(entryVal, `${path}.${entryKey}`, entryKey, depth + 1);
        }
      }
      seen.delete(value);
      return;
    }

    const meta = classifyValue(value);
    out.push({
      path,
      key,
      depth,
      kind: meta.kind,
      summary: meta.summary,
      expandable: false,
      expanded: false,
    });
  };

  walk(root, '$', '$', 0);
  return out;
}

/**
 * Pure zero-DOM ES2022 JSON Tree View controller safe for uni-app and WeChat
 * Mini-Program runtimes. Protects against cyclic object references with a
 * `WeakSet`, caps traversal depth via `maxDepth`, and memoizes flat
 * `visibleNodes` snapshots.
 */
export function createMpJsonTreeModel(options: MpJsonTreeOptions): MpJsonTreeModel {
  let data: unknown = options.data;
  let maxDepth = normalizeMaxDepth(options.maxDepth);
  let expandedPaths: readonly string[] = options.defaultExpandedPaths
    ? [...options.defaultExpandedPaths]
    : ['$'];
  let cachedData: unknown = Symbol('uninit');
  let cachedMaxDepth = -1;
  let cachedKey = '';
  let cachedNodes: readonly MpJsonTreeFlatNode[] = [];
  const listeners = new Set<(snapshot: MpJsonTreeSnapshot) => void>();

  const getSnapshot = (): MpJsonTreeSnapshot => {
    const key = expandedPaths.join('\0');
    if (data !== cachedData || maxDepth !== cachedMaxDepth || key !== cachedKey) {
      cachedData = data;
      cachedMaxDepth = maxDepth;
      cachedKey = key;
      cachedNodes = flattenJsonTree(data, new Set(expandedPaths), maxDepth, false);
    }
    return {
      expandedPaths,
      visibleNodes: cachedNodes,
      maxDepth,
    };
  };

  const emit = (expandedChanged = false): void => {
    if (expandedChanged) {
      options.onExpandedChange?.(expandedPaths);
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
    toggle(path) {
      const exists = expandedPaths.includes(path);
      expandedPaths = exists
        ? expandedPaths.filter((entry) => entry !== path)
        : [...expandedPaths, path];
      emit(true);
      return expandedPaths;
    },
    expandAll() {
      const allExpandable = flattenJsonTree(data, new Set(), maxDepth, true)
        .filter((node) => node.expandable)
        .map((node) => node.path);
      if (
        allExpandable.length === expandedPaths.length &&
        allExpandable.every((path) => expandedPaths.includes(path))
      ) {
        return expandedPaths;
      }
      expandedPaths = allExpandable;
      emit(true);
      return expandedPaths;
    },
    collapseAll() {
      if (expandedPaths.length === 0) return expandedPaths;
      expandedPaths = [];
      emit(true);
      return expandedPaths;
    },
    setData(nextData) {
      data = nextData;
      emit(false);
    },
    setMaxDepth(nextMaxDepth) {
      const normalized = normalizeMaxDepth(nextMaxDepth);
      if (normalized === maxDepth) return false;
      maxDepth = normalized;
      emit(false);
      return true;
    },
  };
}
