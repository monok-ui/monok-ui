import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 JSON Tree View inspector controller inspired by Ark UI JSON Tree View.
 * Uses cycle detection, depth capping, and memoized flat `visibleNodes` projection so
 * React 19 `useSyncExternalStore` stays strictly loop-free.
 */

export type JsonTreeNodeKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null' | 'circular' | 'truncated';

export interface JsonTreeFlatNode {
  readonly path: string;
  readonly key: string;
  readonly depth: number;
  readonly kind: JsonTreeNodeKind;
  readonly summary: string;
  readonly expandable: boolean;
  readonly expanded: boolean;
}

export interface JsonTreeProps {
  data: unknown;
  defaultExpandedPaths?: readonly string[];
  maxDepth?: number;
  onExpandedChange?: (expandedPaths: readonly string[]) => void;
}

export interface JsonTreeSnapshot {
  expandedPaths: readonly string[];
  visibleNodes: readonly JsonTreeFlatNode[];
}

export type JsonTreeEvent =
  | { type: 'TOGGLE'; path: string }
  | { type: 'EXPAND_ALL' }
  | { type: 'COLLAPSE_ALL' };

export type JsonTreeMachine = Machine<JsonTreeSnapshot, JsonTreeEvent, JsonTreeProps>;

interface JsonTreeInternalState {
  expandedPaths: readonly string[];
}

function classify(val: unknown): { kind: JsonTreeNodeKind; summary: string; expandable: boolean } {
  if (val === null) return { kind: 'null', summary: 'null', expandable: false };
  if (Array.isArray(val)) return { kind: 'array', summary: `Array(${val.length})`, expandable: val.length > 0 };
  const t = typeof val;
  if (t === 'object') {
    const count = Object.keys(val as Record<string, unknown>).length;
    return { kind: 'object', summary: `{${count}}`, expandable: count > 0 };
  }
  if (t === 'string') return { kind: 'string', summary: JSON.stringify(val), expandable: false };
  if (t === 'number') return { kind: 'number', summary: String(val), expandable: false };
  if (t === 'boolean') return { kind: 'boolean', summary: String(val), expandable: false };
  return { kind: 'string', summary: String(val), expandable: false };
}

function flattenTree(
  root: unknown,
  expandedSet: ReadonlySet<string>,
  maxDepth: number,
  expandAllMode: boolean
): readonly JsonTreeFlatNode[] {
  const out: JsonTreeFlatNode[] = [];
  const seen = new WeakSet<object>();

  const walk = (value: unknown, path: string, key: string, depth: number) => {
    if (value !== null && typeof value === 'object') {
      if (seen.has(value)) {
        out.push({ path, key, depth, kind: 'circular', summary: '[Circular]', expandable: false, expanded: false });
        return;
      }
      if (depth > maxDepth) {
        out.push({ path, key, depth, kind: 'truncated', summary: '[MaxDepth]', expandable: false, expanded: false });
        return;
      }
      const meta = classify(value);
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
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          walk(v, `${path}.${k}`, k, depth + 1);
        }
      }
      seen.delete(value);
      return;
    }

    const meta = classify(value);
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

export function createJsonTreeMachine(initialProps: JsonTreeProps): JsonTreeMachine {
  let lastData: unknown = Symbol('uninit');
  let lastMaxDepth = -1;
  let lastExpandedKey = '';
  let cachedNodes: readonly JsonTreeFlatNode[] = [];

  return createStoreMachine<
    JsonTreeInternalState,
    JsonTreeEvent,
    JsonTreeProps,
    JsonTreeSnapshot
  >({
    initialProps,
    initialState: {
      expandedPaths: initialProps.defaultExpandedPaths ? [...initialProps.defaultExpandedPaths] : ['$'],
    },
    projectSnapshot(state, props) {
      const maxDepth =
        props.maxDepth !== undefined && Number.isFinite(props.maxDepth) && props.maxDepth >= 0
          ? Math.floor(props.maxDepth)
          : 6;
      const expandedKey = state.expandedPaths.join('\0');
      if (props.data !== lastData || maxDepth !== lastMaxDepth || expandedKey !== lastExpandedKey) {
        lastData = props.data;
        lastMaxDepth = maxDepth;
        lastExpandedKey = expandedKey;
        cachedNodes = flattenTree(props.data, new Set(state.expandedPaths), maxDepth, false);
      }
      return {
        expandedPaths: state.expandedPaths,
        visibleNodes: cachedNodes,
      };
    },
    reduce(state, event, props, effects) {
      const maxDepth =
        props.maxDepth !== undefined && Number.isFinite(props.maxDepth) && props.maxDepth >= 0
          ? Math.floor(props.maxDepth)
          : 6;

      switch (event.type) {
        case 'TOGGLE': {
          const exists = state.expandedPaths.includes(event.path);
          const next = exists
            ? state.expandedPaths.filter((p) => p !== event.path)
            : [...state.expandedPaths, event.path];
          effects.defer(() => props.onExpandedChange?.(next));
          return { expandedPaths: next };
        }
        case 'EXPAND_ALL': {
          const allExpandable = flattenTree(props.data, new Set(), maxDepth, true)
            .filter((n) => n.expandable)
            .map((n) => n.path);
          effects.defer(() => props.onExpandedChange?.(allExpandable));
          return { expandedPaths: allExpandable };
        }
        case 'COLLAPSE_ALL': {
          if (state.expandedPaths.length === 0) return state;
          effects.defer(() => props.onExpandedChange?.([]));
          return { expandedPaths: [] };
        }
      }
    },
  });
}
