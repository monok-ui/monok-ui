import { createStoreMachine, type Machine } from '../kernel.js';

export interface TreeNodeSpec {
  id: string;
  label: string;
  disabled?: boolean;
  children?: TreeNodeSpec[];
}

export interface FlattenedTreeNode {
  id: string;
  label: string;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
}

export interface TreeViewProps {
  nodes: TreeNodeSpec[];
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onExpandedChange?: (ids: string[]) => void;
  onSelect?: (id: string) => void;
}

interface TreeViewInternalState {
  expandedIds: string[];
  selectedId: string | null;
  focusedId: string | null;
}

export interface TreeViewSnapshot {
  expandedIds: string[];
  selectedId: string | null;
  focusedId: string | null;
  visibleNodes: FlattenedTreeNode[];
}

export type TreeViewEvent =
  | { type: 'TOGGLE'; id: string }
  | { type: 'EXPAND'; id: string }
  | { type: 'COLLAPSE'; id: string }
  | { type: 'SELECT'; id: string }
  | { type: 'FOCUS'; id: string }
  | { type: 'NAVIGATE'; direction: 'next' | 'prev' | 'first' | 'last' | 'in' | 'out' };

export type TreeViewMachine = Machine<TreeViewSnapshot, TreeViewEvent, TreeViewProps>;

export function flattenVisibleTree(
  nodes: TreeNodeSpec[],
  expandedSet: Set<string>,
  depth = 0,
  parentId: string | null = null
): FlattenedTreeNode[] {
  const out: FlattenedTreeNode[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const expanded = hasChildren && expandedSet.has(node.id);
    out.push({
      id: node.id,
      label: node.label,
      depth,
      parentId,
      hasChildren,
      expanded,
      disabled: Boolean(node.disabled),
    });
    if (expanded && node.children) {
      out.push(...flattenVisibleTree(node.children, expandedSet, depth + 1, node.id));
    }
  }
  return out;
}

/**
 * Pure zero-DOM Behavior Contract `@monok/tree-view@1`.
 */
export function createTreeViewMachine(initialProps: TreeViewProps): TreeViewMachine {
  let cachedKey = '';
  let cachedVisible: FlattenedTreeNode[] = [];

  const getVisible = (nodes: TreeNodeSpec[], expandedIds: string[]): FlattenedTreeNode[] => {
    const key = `${JSON.stringify(nodes)}\u0001${expandedIds.join('\u0000')}`;
    if (key !== cachedKey) {
      cachedKey = key;
      cachedVisible = flattenVisibleTree(nodes, new Set(expandedIds));
    }
    return cachedVisible;
  };

  const project = (internal: TreeViewInternalState, props: TreeViewProps): TreeViewSnapshot => {
    const expandedIds = props.expandedIds ?? internal.expandedIds;
    const selectedId = props.selectedId !== undefined ? props.selectedId : internal.selectedId;
    return {
      expandedIds,
      selectedId,
      focusedId: internal.focusedId,
      visibleNodes: getVisible(props.nodes, expandedIds),
    };
  };

  return createStoreMachine<TreeViewInternalState, TreeViewEvent, TreeViewProps, TreeViewSnapshot>({
    initialProps,
    initialState: {
      expandedIds: [...(initialProps.expandedIds ?? initialProps.defaultExpandedIds ?? [])],
      selectedId: initialProps.selectedId ?? initialProps.defaultSelectedId ?? null,
      focusedId: null,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const nextExpanded = next.expandedIds ? next.expandedIds : state.expandedIds;
      const nextSelected = next.selectedId !== undefined ? next.selectedId : state.selectedId;
      if (nextExpanded === state.expandedIds && nextSelected === state.selectedId) {
        return state;
      }
      return {
        expandedIds: next.expandedIds ? [...next.expandedIds] : state.expandedIds,
        selectedId: nextSelected,
        focusedId: state.focusedId,
      };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      const visible = snap.visibleNodes;
      const setExpanded = (nextIds: string[]) => {
        effects.defer(() => props.onExpandedChange?.(nextIds));
        return props.expandedIds !== undefined ? state : { ...state, expandedIds: nextIds };
      };

      switch (event.type) {
        case 'EXPAND': {
          const hit = visible.find((n) => n.id === event.id);
          if (!hit || !hit.hasChildren || hit.expanded || hit.disabled) return state;
          return setExpanded([...snap.expandedIds, event.id]);
        }
        case 'COLLAPSE': {
          if (!snap.expandedIds.includes(event.id)) return state;
          return setExpanded(snap.expandedIds.filter((x) => x !== event.id));
        }
        case 'TOGGLE': {
          const hit = visible.find((n) => n.id === event.id);
          if (!hit || !hit.hasChildren || hit.disabled) return state;
          const next = hit.expanded
            ? snap.expandedIds.filter((x) => x !== event.id)
            : [...snap.expandedIds, event.id];
          return setExpanded(next);
        }
        case 'SELECT': {
          const hit = visible.find((n) => n.id === event.id);
          if (!hit || hit.disabled) return state;
          effects.defer(() => props.onSelect?.(event.id));
          return props.selectedId !== undefined
            ? { ...state, focusedId: event.id }
            : { ...state, selectedId: event.id, focusedId: event.id };
        }
        case 'FOCUS':
          return state.focusedId === event.id ? state : { ...state, focusedId: event.id };
        case 'NAVIGATE': {
          const enabled = visible.filter((n) => !n.disabled);
          if (enabled.length === 0) return state;
          const anchor = state.focusedId ?? snap.selectedId ?? enabled[0]!.id;
          const idx = enabled.findIndex((n) => n.id === anchor);
          const current = idx >= 0 ? enabled[idx]! : enabled[0]!;

          if (event.direction === 'first') return { ...state, focusedId: enabled[0]!.id };
          if (event.direction === 'last') return { ...state, focusedId: enabled[enabled.length - 1]!.id };
          if (event.direction === 'next') {
            return { ...state, focusedId: enabled[Math.min(enabled.length - 1, idx + 1)]!.id };
          }
          if (event.direction === 'prev') {
            return { ...state, focusedId: enabled[Math.max(0, idx - 1)]!.id };
          }
          if (event.direction === 'in') {
            if (current.hasChildren && !current.expanded) {
              return setExpanded([...snap.expandedIds, current.id]);
            }
            const nextChild = enabled[idx + 1];
            if (nextChild && nextChild.parentId === current.id) {
              return { ...state, focusedId: nextChild.id };
            }
            return state;
          }
          if (event.direction === 'out') {
            if (current.hasChildren && current.expanded) {
              return setExpanded(snap.expandedIds.filter((x) => x !== current.id));
            }
            if (current.parentId) return { ...state, focusedId: current.parentId };
            return state;
          }
          return state;
        }
        default:
          return state;
      }
    },
  });
}
