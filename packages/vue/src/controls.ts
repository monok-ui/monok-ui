import { defineComponent, h, useId, type PropType } from 'vue';
import {
  createPinInputMachine,
  createSliderMachine,
  createToastQueueMachine,
  type ToastQueueEvent,
  type ToastQueueSnapshot,
} from '@monok-ui/core';
import {
  connectPinInput,
  connectSlider,
  connectToastViewport,
  toVueProps,
} from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkSlider = defineComponent({
  name: 'MkSlider',
  props: {
    modelValue: { type: Number, default: undefined },
    defaultValue: { type: Number, default: 0 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    label: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'commit'],
  setup(props, { emit }) {
    const labelId = useId();
    const { snapshot, send } = useMachine(createSliderMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      step: props.step,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange: (val: number) => emit('update:modelValue', val),
      onValueCommit: (val: number) => emit('commit', val),
    }));

    return () => {
      const snap = snapshot.value;
      const parts = connectSlider(snap, send, props.label ? { labelId } : undefined);
      const pct = `${Math.round(snap.ratio * 10000) / 100}%`;
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
        props.label ? h('span', { id: labelId, style: { fontSize: '12.5px', fontWeight: 600 } }, props.label) : null,
        h('div', toVueProps(parts.root), [
          h('div', toVueProps(parts.track), [
            h('div', { ...toVueProps(parts.range), style: { width: pct } }),
            h('div', { ...toVueProps(parts.thumb), style: { left: pct } }),
          ]),
        ]),
      ]);
    };
  },
});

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

export const MkToastViewport = defineComponent({
  name: 'MkToastViewport',
  props: {
    snapshot: { type: Object as PropType<ToastQueueSnapshot>, required: true },
    send: { type: Function as PropType<(ev: ToastQueueEvent) => void>, required: true },
  },
  setup(props) {
    return () => {
      if (props.snapshot.items.length === 0) return null;
      const parts = connectToastViewport(props.snapshot, props.send);
      return h(
        'div',
        toVueProps(parts.viewport),
        props.snapshot.items.map((item) =>
          h('div', { key: item.id, ...toVueProps(parts.getToastProps(item.id, item.tone)) }, [
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } }, [
              h('strong', { style: { fontSize: '13px' } }, item.title),
              item.description ? h('span', { style: { fontSize: '12px', opacity: 0.78 } }, item.description) : null,
            ]),
            h('button', toVueProps(parts.getDismissProps(item.id)), '×'),
          ])
        )
      );
    };
  },
});

export { createToastQueueMachine };
