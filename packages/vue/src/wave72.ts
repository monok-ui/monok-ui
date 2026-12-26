import { defineComponent, h, useId, type PropType } from 'vue';
import { createNumberFieldMachine, negotiateLanguage } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkNumberField = defineComponent({
  name: 'MkNumberField',
  props: {
    value: { type: Number as PropType<number | null>, default: undefined },
    defaultValue: { type: Number as PropType<number | null>, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 },
    decimalSeparator: { type: String, default: undefined },
    groupSeparator: { type: String, default: undefined },
    label: { type: String, required: true },
    decrementLabel: { type: String, default: 'Decrease' },
    incrementLabel: { type: String, default: 'Increase' },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    onValueChange: { type: Function as PropType<(value: number | null) => void>, default: undefined },
  },
  setup(props) {
    const inputId = useId();
    const { snapshot, send } = useMachine(
      () =>
        createNumberFieldMachine({
          value: props.value,
          defaultValue: props.defaultValue,
          min: props.min,
          max: props.max,
          step: props.step,
          decimalSeparator: props.decimalSeparator,
          groupSeparator: props.groupSeparator,
          disabled: props.disabled,
          readOnly: props.readOnly,
          required: props.required,
          invalid: props.invalid,
          onValueChange: props.onValueChange,
        }),
      () => ({
        value: props.value,
        defaultValue: props.defaultValue,
        min: props.min,
        max: props.max,
        step: props.step,
        decimalSeparator: props.decimalSeparator,
        groupSeparator: props.groupSeparator,
        disabled: props.disabled,
        readOnly: props.readOnly,
        required: props.required,
        invalid: props.invalid,
        onValueChange: props.onValueChange,
      }),
    );

    const onKeydown = (event: KeyboardEvent): void => {
      if (isImeComposing(event)) return;
      const s = snapshot.value;
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        send({ type: 'INCREMENT' });
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        send({ type: 'DECREMENT' });
      } else if (event.key === 'Home' && s.min !== undefined) {
        event.preventDefault();
        send({ type: 'SET_MIN' });
      } else if (event.key === 'End' && s.max !== undefined) {
        event.preventDefault();
        send({ type: 'SET_MAX' });
      } else if (event.key === 'Enter') {
        send({ type: 'COMMIT' });
      }
    };

    return () => {
      const s = snapshot.value;
      return h(
        'div',
        {
          'data-scope': 'number-field',
          'data-part': 'root',
          'data-disabled': s.disabled ? 'true' : undefined,
          'data-invalid': s.invalid ? 'true' : undefined,
        },
        [
          h('label', { for: inputId, 'data-scope': 'number-field', 'data-part': 'label' }, props.label),
          h('div', { 'data-scope': 'number-field', 'data-part': 'group' }, [
            h(
              'button',
              {
                type: 'button',
                'data-scope': 'number-field',
                'data-part': 'decrement',
                'aria-label': props.decrementLabel,
                disabled: !s.canDecrement,
                onClick: () => send({ type: 'DECREMENT' }),
              },
              '-',
            ),
            h('input', {
              id: inputId,
              type: 'text',
              role: s.role,
              inputmode: s.inputMode,
              value: s.inputValue,
              disabled: s.disabled,
              readonly: s.readOnly,
              required: s.required,
              'aria-invalid': s.invalid ? 'true' : undefined,
              'aria-valuenow': s.ariaValueNow,
              'aria-valuemin': s.ariaValueMin,
              'aria-valuemax': s.ariaValueMax,
              'aria-valuetext': s.ariaValueText,
              'data-scope': 'number-field',
              'data-part': 'input',
              onInput: (e: Event) => send({ type: 'SET_INPUT', raw: (e.target as HTMLInputElement).value }),
              onBlur: () => send({ type: 'COMMIT' }),
              onKeydown,
            }),
            h(
              'button',
              {
                type: 'button',
                'data-scope': 'number-field',
                'data-part': 'increment',
                'aria-label': props.incrementLabel,
                disabled: !s.canIncrement,
                onClick: () => send({ type: 'INCREMENT' }),
              },
              '+',
            ),
          ]),
        ],
      );
    };
  },
});

export const MkAcceptLanguageBadge = defineComponent({
  name: 'MkAcceptLanguageBadge',
  props: {
    header: { type: String, required: true },
    supported: { type: Array as PropType<readonly string[]>, required: true },
    fallback: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const matched = negotiateLanguage(props.header, props.supported, props.fallback);
      return h(
        'span',
        {
          'data-scope': 'accept-language',
          'data-part': 'root',
          'data-matched': matched ? 'true' : 'false',
        },
        matched ?? 'No match',
      );
    };
  },
});
