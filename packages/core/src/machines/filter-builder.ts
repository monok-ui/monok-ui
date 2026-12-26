import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 structured FilterBuilder state machine inspired by Mantine PillsInput
 * and modern SaaS query chip builders. Supports add/update/remove/clear, single-step undo,
 * memoized chip arrays, and safe query serialization.
 */

export type FilterOperator = 'eq' | 'neq' | 'contains' | 'gt' | 'lt';

export interface FilterRule {
  readonly id: string;
  readonly field: string;
  readonly operator: FilterOperator;
  readonly value: string;
}

export interface FilterBuilderProps {
  defaultRules?: readonly FilterRule[];
  maxRules?: number;
  onRulesChange?: (rules: FilterRule[]) => void;
}

export interface FilterBuilderSnapshot {
  rules: readonly FilterRule[];
  count: number;
  canUndo: boolean;
  queryString: string;
  atLimit: boolean;
}

export type FilterBuilderEvent =
  | { type: 'ADD_RULE'; rule: FilterRule }
  | { type: 'UPDATE_RULE'; id: string; patch: Partial<Omit<FilterRule, 'id'>> }
  | { type: 'REMOVE_RULE'; id: string }
  | { type: 'UNDO_REMOVE' }
  | { type: 'CLEAR_ALL' };

export type FilterBuilderMachine = Machine<
  FilterBuilderSnapshot,
  FilterBuilderEvent,
  FilterBuilderProps
>;

interface FilterBuilderInternalState {
  rules: readonly FilterRule[];
  lastRemoved: { rule: FilterRule; index: number } | null;
}

export function serializeFilterRules(rules: readonly FilterRule[]): string {
  const parts: string[] = [];
  for (const rule of rules) {
    const field = rule.field.trim();
    const val = rule.value.trim();
    if (!field || !val) continue;
    parts.push(`${encodeURIComponent(field)}[${rule.operator}]=${encodeURIComponent(val)}`);
  }
  return parts.join('&');
}

export function createFilterBuilderMachine(
  initialProps: FilterBuilderProps = {}
): FilterBuilderMachine {
  const initRules = initialProps.defaultRules ? [...initialProps.defaultRules] : [];

  return createStoreMachine<
    FilterBuilderInternalState,
    FilterBuilderEvent,
    FilterBuilderProps,
    FilterBuilderSnapshot
  >({
    initialProps,
    initialState: {
      rules: initRules,
      lastRemoved: null,
    },
    projectSnapshot(state, props) {
      const limit =
        props.maxRules !== undefined && Number.isFinite(props.maxRules) && props.maxRules > 0
          ? Math.floor(props.maxRules)
          : Infinity;
      return {
        rules: state.rules,
        count: state.rules.length,
        canUndo: state.lastRemoved !== null,
        queryString: serializeFilterRules(state.rules),
        atLimit: state.rules.length >= limit,
      };
    },
    reduce(state, event, props, effects) {
      const limit =
        props.maxRules !== undefined && Number.isFinite(props.maxRules) && props.maxRules > 0
          ? Math.floor(props.maxRules)
          : Infinity;

      switch (event.type) {
        case 'ADD_RULE': {
          if (state.rules.length >= limit) return state;
          if (!event.rule.id.trim() || !event.rule.field.trim()) return state;
          if (state.rules.some((entry) => entry.id === event.rule.id)) return state;
          const next = [...state.rules, event.rule];
          effects.defer(() => props.onRulesChange?.([...next]));
          return { rules: next, lastRemoved: null };
        }
        case 'UPDATE_RULE': {
          const idx = state.rules.findIndex((entry) => entry.id === event.id);
          if (idx === -1) return state;
          const existing = state.rules[idx];
          if (!existing) return state;
          const updated: FilterRule = {
            id: existing.id,
            field: event.patch.field !== undefined ? event.patch.field : existing.field,
            operator: event.patch.operator !== undefined ? event.patch.operator : existing.operator,
            value: event.patch.value !== undefined ? event.patch.value : existing.value,
          };
          const next = state.rules.map((entry, i) => (i === idx ? updated : entry));
          effects.defer(() => props.onRulesChange?.([...next]));
          return { ...state, rules: next };
        }
        case 'REMOVE_RULE': {
          const idx = state.rules.findIndex((entry) => entry.id === event.id);
          if (idx === -1) return state;
          const removed = state.rules[idx];
          if (!removed) return state;
          const next = state.rules.filter((entry) => entry.id !== event.id);
          effects.defer(() => props.onRulesChange?.([...next]));
          return { rules: next, lastRemoved: { rule: removed, index: idx } };
        }
        case 'UNDO_REMOVE': {
          if (!state.lastRemoved || state.rules.length >= limit) return state;
          const next = [...state.rules];
          const insertAt = Math.min(next.length, Math.max(0, state.lastRemoved.index));
          next.splice(insertAt, 0, state.lastRemoved.rule);
          effects.defer(() => props.onRulesChange?.([...next]));
          return { rules: next, lastRemoved: null };
        }
        case 'CLEAR_ALL': {
          if (state.rules.length === 0) return state;
          effects.defer(() => props.onRulesChange?.([]));
          return { rules: [], lastRemoved: null };
        }
      }
    },
  });
}
