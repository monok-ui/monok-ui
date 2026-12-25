import { createStoreMachine, type Machine } from '../kernel.js';

export interface TagInputProps {
  defaultTags?: readonly string[];
  maxTags?: number;
  allowDuplicates?: boolean;
  /** Case-insensitive deduplication when `allowDuplicates` is false (default `true`). */
  caseInsensitiveDedupe?: boolean;
  disabled?: boolean;
  delimiters?: readonly string[];
  onTagsChange?: (tags: string[]) => void;
}

export interface TagInputSnapshot {
  tags: string[];
  draft: string;
  count: number;
  atLimit: boolean;
  disabled: boolean;
}

export type TagInputEvent =
  | { type: 'CHANGE_DRAFT'; value: string }
  | { type: 'COMMIT'; raw?: string }
  | { type: 'PASTE'; text: string }
  | { type: 'REMOVE_TAG'; tag: string; index?: number }
  | { type: 'REMOVE_LAST' }
  | { type: 'CLEAR' };

export type TagInputMachine = Machine<TagInputSnapshot, TagInputEvent, TagInputProps>;

interface TagInputInternalState {
  tags: string[];
  draft: string;
  cachedKey: string;
  cachedTags: string[];
}

function splitTokens(raw: string, delimiters: readonly string[]): string[] {
  const escaped = delimiters
    .filter((d) => d.length > 0)
    .map((d) => d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const re = escaped.length > 0 ? new RegExp(`(?:${escaped}|\\r?\\n)+`) : /\r?\n+/;
  return raw
    .split(re)
    .map((part) => part.trim())
    .filter(Boolean);
}

function appendTokens(
  current: readonly string[],
  candidates: readonly string[],
  props: TagInputProps
): string[] {
  const next = [...current];
  const allowDuplicates = Boolean(props.allowDuplicates);
  const ci = props.caseInsensitiveDedupe ?? true;
  const maxTags = props.maxTags;
  const hasLimit = maxTags !== undefined && Number.isFinite(maxTags) && maxTags >= 0;

  for (const token of candidates) {
    if (hasLimit && next.length >= (maxTags as number)) break;
    if (!allowDuplicates) {
      const normalized = ci ? token.toLowerCase() : token;
      const exists = next.some((existing) => (ci ? existing.toLowerCase() : existing) === normalized);
      if (exists) continue;
    }
    next.push(token);
  }
  return next;
}

/**
 * Pure zero-DOM tokenized TagInput contract with delimiter/paste splitting,
 * case-insensitive deduplication, `maxTags` clamping, and memoized `tags` projection.
 */
export function createTagInputMachine(initialProps: TagInputProps = {}): TagInputMachine {
  const project = (state: TagInputInternalState, props: TagInputProps): TagInputSnapshot => {
    const key = JSON.stringify(state.tags);
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedTags = state.tags.slice();
    }
    const maxTags = props.maxTags;
    const atLimit =
      maxTags !== undefined && Number.isFinite(maxTags) && state.cachedTags.length >= maxTags;
    return {
      tags: state.cachedTags,
      draft: state.draft,
      count: state.cachedTags.length,
      atLimit,
      disabled: Boolean(props.disabled),
    };
  };

  return createStoreMachine<
    TagInputInternalState,
    TagInputEvent,
    TagInputProps,
    TagInputSnapshot
  >({
    initialProps,
    initialState: {
      tags: initialProps.defaultTags
        ? appendTokens([], initialProps.defaultTags, initialProps)
        : [],
      draft: '',
      cachedKey: '',
      cachedTags: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const delimiters = props.delimiters ?? [',', ';'];

      if (event.type === 'CHANGE_DRAFT') {
        return { ...state, draft: event.value };
      }

      if (event.type === 'COMMIT') {
        const source = event.raw ?? state.draft;
        const tokens = splitTokens(source, delimiters);
        if (tokens.length === 0) return { ...state, draft: '' };
        const nextTags = appendTokens(state.tags, tokens, props);
        const changed = nextTags.length !== state.tags.length;
        if (changed) effects.defer(() => props.onTagsChange?.(nextTags));
        return { ...state, tags: nextTags, draft: '', cachedKey: '' };
      }

      if (event.type === 'PASTE') {
        const tokens = splitTokens(event.text, delimiters);
        if (tokens.length === 0) return state;
        const nextTags = appendTokens(state.tags, tokens, props);
        if (nextTags.length !== state.tags.length) {
          effects.defer(() => props.onTagsChange?.(nextTags));
        }
        return { ...state, tags: nextTags, cachedKey: '' };
      }

      if (event.type === 'REMOVE_TAG') {
        const targetIdx =
          event.index !== undefined &&
          Number.isInteger(event.index) &&
          event.index >= 0 &&
          event.index < state.tags.length &&
          state.tags[event.index] === event.tag
            ? event.index
            : state.tags.indexOf(event.tag);
        if (targetIdx < 0) return state;
        const nextTags = state.tags.filter((_, i) => i !== targetIdx);
        effects.defer(() => props.onTagsChange?.(nextTags));
        return { ...state, tags: nextTags, cachedKey: '' };
      }

      if (event.type === 'REMOVE_LAST') {
        if (state.draft.length > 0 || state.tags.length === 0) return state;
        const nextTags = state.tags.slice(0, -1);
        effects.defer(() => props.onTagsChange?.(nextTags));
        return { ...state, tags: nextTags, cachedKey: '' };
      }

      if (event.type === 'CLEAR') {
        if (state.tags.length === 0 && state.draft === '') return state;
        effects.defer(() => props.onTagsChange?.([]));
        return { ...state, tags: [], draft: '', cachedKey: '' };
      }

      return state;
    },
  });
}
