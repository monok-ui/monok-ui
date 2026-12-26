import { defineComponent, h, useId } from 'vue';
import { createPinInputMachine, createSliderMachine, createToastQueueMachine } from '@monok-ui/core';
import { connectPinInput, connectSlider, toVueProps } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './toast.js';
export { MkSlider } from './fields.js';

export const MkPinInput = defineComponent({
  name: 'MkPinInput',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: '' },
    length: { type: Number, default: 6 },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'complete'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createPinInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      length: props.length,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange: (val: string) => emit('update:modelValue', val),
      onComplete: (val: string) => emit('complete', val),
    }));

    return () => {
      const snap = snapshot.value;
      const parts = connectPinInput(snap, send);
      return h(
        'div',
        toVueProps(parts.root),
        snap.cells.map((_cell, index) =>
          h('input', {
            key: index,
            ...toVueProps(parts.getCellProps(index)),
            onInput: (event: Event) => {
              const target = event.target as HTMLInputElement | null;
              if (target) send({ type: 'SET_CHAR', index, char: target.value });
            },
          })
        )
      );
    };
  },
});

export { createToastQueueMachine };
