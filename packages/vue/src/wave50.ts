import { defineComponent, h, type PropType } from 'vue';
import {
  createCopyFeedbackMachine,
  createStepsProgressMachine,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkCopyFeedback = defineComponent({
  name: 'MkCopyFeedback',
  props: {
    value: { type: String, required: true },
    idleLabel: { type: String, default: 'Copy' },
    copiedLabel: { type: String, default: 'Copied' },
  },
  emits: ['copy'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createCopyFeedbackMachine, () => ({
      value: props.value,
      onCopy: (v: string) => emit('copy', v),
    }));

    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'copy-feedback',
          'data-part': 'root',
          'data-status': snapshot.value.status,
          onClick: () => send({ type: 'COPY_SUCCESS' }),
        },
        snapshot.value.copied ? props.copiedLabel : props.idleLabel
      );
  },
});

export const MkStepsProgress = defineComponent({
  name: 'MkStepsProgress',
  props: {
    count: { type: Number, required: true },
    linear: { type: Boolean, default: false },
    labels: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: ['stepChange', 'complete'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createStepsProgressMachine, () => ({
      count: props.count,
      linear: props.linear,
      onStepChange: (s: number) => emit('stepChange', s),
      onComplete: () => emit('complete'),
    }));

    return () =>
      h('section', { 'data-scope': 'steps-progress', 'data-part': 'root' }, [
        h('div', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': snapshot.value.percent }, [
          h('span', { 'data-part': 'fill', style: { inlineSize: `${snapshot.value.percent}%` } }),
        ]),
        h(
          'ol',
          { 'data-part': 'list' },
          Array.from({ length: snapshot.value.count }, (_, idx) =>
            h('li', { key: idx, 'data-part': 'item' }, [
              h('button', { type: 'button', onClick: () => send({ type: 'GO_TO', step: idx }) }, props.labels[idx] ?? `Step ${idx + 1}`),
            ])
          )
        ),
      ]);
  },
});
