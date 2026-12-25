import { defineComponent, h, type PropType } from 'vue';
import { createRadioGroupMachine, type RadioItemSpec } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkKbd = defineComponent({
  name: 'MkKbd',
  setup(_props, { slots }) {
    return () => h('kbd', { 'data-scope': 'kbd', 'data-part': 'root' }, slots.default?.());
  },
});

export const MkLivePill = defineComponent({
  name: 'MkLivePill',
  props: {
    label: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-scope': 'live-pill', 'data-part': 'root', 'data-active': props.active ? 'true' : 'false' },
        [h('span', { 'data-scope': 'live-pill', 'data-part': 'dot', 'aria-hidden': 'true' }), h('span', props.label)]
      );
  },
});

export const MkSkeleton = defineComponent({
  name: 'MkSkeleton',
  props: {
    width: { type: [String, Number], default: '100%' },
    height: { type: [String, Number], default: 16 },
  },
  setup(props) {
    return () =>
      h('div', {
        'aria-hidden': 'true',
        'data-scope': 'skeleton',
        'data-part': 'root',
        style: {
          width: typeof props.width === 'number' ? `${props.width}px` : props.width,
          height: typeof props.height === 'number' ? `${props.height}px` : props.height,
        },
      });
  },
});

export const MkSegmentedControl = defineComponent({
  name: 'MkSegmentedControl',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    items: { type: Array as PropType<Array<RadioItemSpec & { label: string }>>, required: true },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createRadioGroupMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items.map(({ value, disabled }) => ({ value, disabled })),
      disabled: props.disabled,
      onValueChange: (val: string) => {
        emit('update:modelValue', val);
        emit('change', val);
      },
    }));

    return () =>
      h(
        'div',
        { role: 'radiogroup', 'data-scope': 'segmented', 'data-part': 'root' },
        props.items.map((item) => {
          const checked = snapshot.value.value === item.value;
          return h(
            'button',
            {
              key: item.value,
              type: 'button',
              role: 'radio',
              'aria-checked': checked ? 'true' : 'false',
              disabled: snapshot.value.disabled || item.disabled,
              'data-scope': 'segmented',
              'data-part': 'item',
              'data-state': checked ? 'checked' : 'unchecked',
              onClick: () => send({ type: 'SELECT', value: item.value }),
            },
            item.label
          );
        })
      );
  },
});
