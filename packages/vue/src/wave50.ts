import { defineComponent, h } from 'vue';
import { createCopyFeedbackMachine } from '@monok-ui/core';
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
