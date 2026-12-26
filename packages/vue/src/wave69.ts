import { defineComponent, h } from 'vue';
import { createInputGroupMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export { MkSpinner } from './display.js';

export const MkInputGroup = defineComponent({
  name: 'MkInputGroup',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: '' },
    placeholder: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    clearable: { type: Boolean, default: false },
    clearLabel: { type: String, default: 'Clear input' },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'clear'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(
      () =>
        createInputGroupMachine({
          value: props.modelValue,
          defaultValue: props.defaultValue,
          disabled: props.disabled,
          readOnly: props.readOnly,
          invalid: props.invalid,
          clearable: props.clearable,
          hasPrefix: Boolean(slots.prefix),
          hasSuffix: Boolean(slots.suffix),
          onValueChange: (val) => emit('update:modelValue', val),
          onClear: () => emit('clear'),
        }),
      () => ({
        value: props.modelValue,
        defaultValue: props.defaultValue,
        disabled: props.disabled,
        readOnly: props.readOnly,
        invalid: props.invalid,
        clearable: props.clearable,
        hasPrefix: Boolean(slots.prefix),
        hasSuffix: Boolean(slots.suffix),
        onValueChange: (val: string) => emit('update:modelValue', val),
        onClear: () => emit('clear'),
      }),
    );

    return () => {
      const s = snapshot.value;
      return h(
        'div',
        {
          'data-scope': 'input-group',
          'data-part': 'root',
          'data-focused': s.focused ? 'true' : 'false',
          'data-disabled': s.disabled ? 'true' : 'false',
          'data-invalid': s.invalid ? 'true' : 'false',
        },
        [
          slots.prefix ? h('span', { 'data-scope': 'input-group', 'data-part': 'prefix' }, slots.prefix()) : null,
          h('input', {
            'data-scope': 'input-group',
            'data-part': 'input',
            type: 'text',
            value: s.value,
            placeholder: props.placeholder,
            disabled: s.disabled,
            readonly: s.readOnly,
            'aria-invalid': s.invalid || undefined,
            'aria-label': props.ariaLabel,
            onFocus: () => send({ type: 'FOCUS' }),
            onBlur: () => send({ type: 'BLUR' }),
            onInput: (e: Event) => send({ type: 'SET_VALUE', value: (e.target as HTMLInputElement).value }),
          }),
          s.showClear
            ? h(
                'button',
                {
                  type: 'button',
                  'data-scope': 'input-group',
                  'data-part': 'clear',
                  'aria-label': props.clearLabel,
                  onClick: () => send({ type: 'CLEAR' }),
                },
                '×',
              )
            : null,
          slots.suffix ? h('span', { 'data-scope': 'input-group', 'data-part': 'suffix' }, slots.suffix()) : null,
        ],
      );
    };
  },
});
