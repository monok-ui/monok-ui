import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 Fieldset grouping & contextual state propagation machine.
 * Avoids native `<fieldset>` flex/grid browser bugs while cascading `disabled`, `readOnly`,
 * `required`, and `invalid` flags alongside `aria-labelledby` / `aria-describedby`.
 */
export interface FieldsetProps {
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  legendId?: string;
  errorId?: string;
  descriptionId?: string;
}

export interface FieldsetState {
  touched: boolean;
}

export type FieldsetEvent = { type: 'TOUCH' } | { type: 'RESET_TOUCH' };

export interface FieldsetSnapshot {
  role: 'group';
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  touched: boolean;
  ariaLabelledBy: string | undefined;
  ariaDescribedBy: string | undefined;
  ariaInvalid: 'true' | undefined;
  ariaDisabled: 'true' | undefined;
}

export type FieldsetMachine = Machine<FieldsetSnapshot, FieldsetEvent, FieldsetProps>;

export function createFieldsetMachine(initialProps: FieldsetProps = {}): FieldsetMachine {
  return createStoreMachine<FieldsetState, FieldsetEvent, FieldsetProps, FieldsetSnapshot>({
    initialState: { touched: false },
    initialProps,
    reduce(state, event) {
      if (event.type === 'TOUCH') return state.touched ? state : { touched: true };
      if (event.type === 'RESET_TOUCH') return state.touched ? { touched: false } : state;
      return state;
    },
    projectSnapshot(state, props) {
      const disabled = Boolean(props.disabled);
      const invalid = Boolean(props.invalid);
      const desc = props.descriptionId?.trim() ?? '';
      const err = invalid ? (props.errorId?.trim() ?? '') : '';
      const ariaDescribedBy = desc && err ? `${desc} ${err}` : desc || err || undefined;
      return {
        role: 'group',
        disabled,
        readOnly: Boolean(props.readOnly),
        required: Boolean(props.required),
        invalid,
        touched: state.touched,
        ariaLabelledBy: props.legendId?.trim() || undefined,
        ariaDescribedBy,
        ariaInvalid: invalid ? 'true' : undefined,
        ariaDisabled: disabled ? 'true' : undefined,
      };
    },
  });
}
