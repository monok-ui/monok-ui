import { defineComponent, h } from 'vue';
import { createInlineConfirmMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkInlineConfirm = defineComponent({
  name: 'MkInlineConfirm',
  props: {
    idleLabel: { type: String, default: 'Delete' },
    armedLabel: { type: String, default: 'Click again to confirm' },
    confirmedLabel: { type: String, default: 'Deleted' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['confirm'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createInlineConfirmMachine, () => ({
      disabled: props.disabled,
      onConfirm: () => emit('confirm'),
    }));

    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'inline-confirm',
          'data-part': 'root',
          'data-phase': snapshot.value.phase,
          'aria-live': 'polite',
          disabled: snapshot.value.disabled || snapshot.value.phase === 'confirmed',
          onClick: () => send({ type: 'PRESS' }),
        },
        snapshot.value.phase === 'armed'
          ? props.armedLabel
          : snapshot.value.phase === 'confirmed'
            ? props.confirmedLabel
            : props.idleLabel
      );
  },
});
