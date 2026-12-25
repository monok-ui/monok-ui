import { createStoreMachine, type Machine } from '../kernel.js';

export interface EditableProps {
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  readOnly?: boolean;
  submitOnBlur?: boolean;
  trimOnCommit?: boolean;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  onValueCommit?: (value: string) => void;
  onCancel?: (previousValue: string) => void;
}

interface EditableInternalState {
  value: string;
  draft: string;
  editing: boolean;
}

export interface EditableSnapshot {
  value: string;
  draft: string;
  editing: boolean;
  disabled: boolean;
  readOnly: boolean;
  isEmpty: boolean;
  placeholder: string;
  state: 'editing' | 'preview';
}

export type EditableEvent =
  | { type: 'EDIT' }
  | { type: 'CHANGE'; value: string }
  | { type: 'COMMIT' }
  | { type: 'CANCEL' }
  | { type: 'BLUR' }
  | { type: 'SYNC_EXTERNAL'; value: string };

export type EditableMachine = Machine<EditableSnapshot, EditableEvent, EditableProps>;

export function createEditableMachine(initialProps: EditableProps = {}): EditableMachine {
  const initialValue = initialProps.value ?? initialProps.defaultValue ?? '';

  const project = (internal: EditableInternalState, props: EditableProps): EditableSnapshot => {
    const value = props.value !== undefined ? props.value : internal.value;
    const disabled = Boolean(props.disabled);
    const readOnly = Boolean(props.readOnly);
    const editing = disabled || readOnly ? false : internal.editing;
    const displayValue = editing ? internal.draft : value;
    return {
      value,
      draft: editing ? internal.draft : value,
      editing,
      disabled,
      readOnly,
      isEmpty: displayValue.length === 0,
      placeholder: props.placeholder ?? '',
      state: editing ? 'editing' : 'preview',
    };
  };

  return createStoreMachine<EditableInternalState, EditableEvent, EditableProps, EditableSnapshot>({
    initialProps,
    initialState: {
      value: initialValue,
      draft: initialValue,
      editing: false,
    },
    projectSnapshot: project,
    onPropsChange(state, _prev, next) {
      const value = next.value !== undefined ? next.value : state.value;
      const editing = next.disabled || next.readOnly ? false : state.editing;
      const draft = editing ? state.draft : value;
      if (value === state.value && editing === state.editing && draft === state.draft) {
        return state;
      }
      return { value, draft, editing };
    },
    reduce(state, event, props, effects) {
      const snap = project(state, props);
      switch (event.type) {
        case 'SYNC_EXTERNAL': {
          if (event.value === state.value && (!state.editing || event.value === state.draft)) {
            return state;
          }
          return {
            value: event.value,
            draft: state.editing ? state.draft : event.value,
            editing: state.editing,
          };
        }
        case 'EDIT': {
          if (snap.disabled || snap.readOnly || snap.editing) return state;
          return {
            ...state,
            value: snap.value,
            draft: snap.value,
            editing: true,
          };
        }
        case 'CHANGE': {
          if (snap.disabled || snap.readOnly || !snap.editing) return state;
          if (event.value === state.draft) return state;
          return { ...state, draft: event.value };
        }
        case 'CANCEL': {
          if (!snap.editing) return state;
          const prev = snap.value;
          effects.defer(() => props.onCancel?.(prev));
          return {
            ...state,
            draft: prev,
            editing: false,
          };
        }
        case 'BLUR': {
          if (!snap.editing) return state;
          if (props.submitOnBlur === false) {
            const prev = snap.value;
            effects.defer(() => props.onCancel?.(prev));
            return { ...state, draft: prev, editing: false };
          }
          const committed = props.trimOnCommit ? state.draft.trim() : state.draft;
          const changed = committed !== snap.value;
          effects.defer(() => {
            if (changed) props.onValueChange?.(committed);
            props.onValueCommit?.(committed);
          });
          return {
            value: props.value !== undefined ? state.value : committed,
            draft: committed,
            editing: false,
          };
        }
        case 'COMMIT': {
          if (!snap.editing) return state;
          const committed = props.trimOnCommit ? state.draft.trim() : state.draft;
          const changed = committed !== snap.value;
          effects.defer(() => {
            if (changed) props.onValueChange?.(committed);
            props.onValueCommit?.(committed);
          });
          return {
            value: props.value !== undefined ? state.value : committed,
            draft: committed,
            editing: false,
          };
        }
        default:
          return state;
      }
    },
  });
}
