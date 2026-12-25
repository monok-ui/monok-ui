import { createStoreMachine, type Machine } from '../kernel.js';

export interface CascaderOption {
  value: string;
  label: string;
  disabled?: boolean;
  children?: CascaderOption[];
}

export interface CascaderProps {
  options: CascaderOption[];
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[], labels: string[]) => void;
}

interface CascaderInternalState {
  path: string[];
}

export interface CascaderSnapshot {
  path: string[];
  labels: string[];
  columns: CascaderOption[][];
  isComplete: boolean;
}

export type CascaderEvent =
  | { type: 'SELECT_AT'; level: number; value: string }
  | { type: 'CLEAR' };

export type CascaderMachine = Machine<CascaderSnapshot, CascaderEvent, CascaderProps>;

function resolveColumnsAndLabels(
  options: CascaderOption[],
  path: string[]
): { columns: CascaderOption[][]; labels: string[]; isComplete: boolean } {
  const columns: CascaderOption[][] = [options];
  const labels: string[] = [];
  let currentList = options;
  let lastMatched: CascaderOption | null = null;

  for (const val of path) {
    const match = currentList.find((o) => o.value === val);
    if (!match) break;
    labels.push(match.label);
    lastMatched = match;
    if (match.children && match.children.length > 0) {
      columns.push(match.children);
      currentList = match.children;
    } else {
      break;
    }
  }

  const isComplete = Boolean(lastMatched && (!lastMatched.children || lastMatched.children.length === 0));
  return { columns, labels, isComplete };
}

/**
 * Pure zero-DOM Behavior Contract `@monok/cascader@1` (AntD / TDesign / Vant multi-level picker).
 */
export function createCascaderMachine(initialProps: CascaderProps): CascaderMachine {
  let cachedKey = '';
  let cachedResolved: { columns: CascaderOption[][]; labels: string[]; isComplete: boolean } = {
    columns: [initialProps.options],
    labels: [],
    isComplete: false,
  };

  const project = (internal: CascaderInternalState, props: CascaderProps): CascaderSnapshot => {
    const activePath = props.path ?? internal.path;
    const key = `${JSON.stringify(props.options)}\u0001${activePath.join('\u0000')}`;
    if (key !== cachedKey) {
      cachedKey = key;
      cachedResolved = resolveColumnsAndLabels(props.options, activePath);
    }
    return {
      path: activePath,
      labels: cachedResolved.labels,
      columns: cachedResolved.columns,
      isComplete: cachedResolved.isComplete,
    };
  };

  return createStoreMachine<CascaderInternalState, CascaderEvent, CascaderProps, CascaderSnapshot>({
    initialProps,
    initialState: { path: [...(initialProps.path ?? initialProps.defaultPath ?? [])] },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      return next.path ? { path: [...next.path] } : state;
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'SELECT_AT': {
          const col = snap.columns[event.level];
          const option = col?.find((o) => o.value === event.value);
          if (!option || option.disabled) return state;
          const nextPath = [...snap.path.slice(0, event.level), event.value];
          const { labels } = resolveColumnsAndLabels(props.options, nextPath);
          effects.defer(() => props.onPathChange?.(nextPath, labels));
          return props.path !== undefined ? state : { path: nextPath };
        }
        case 'CLEAR': {
          if (snap.path.length === 0) return state;
          effects.defer(() => props.onPathChange?.([], []));
          return props.path !== undefined ? state : { path: [] };
        }
        default:
          return state;
      }
    },
  });
}
