import { defineComponent, h } from 'vue';
import { createCountdownButtonMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkCountdownButton = defineComponent({
  name: 'MkCountdownButton',
  props: {
    cooldownSeconds: { type: Number, default: 60 },
    idleLabel: { type: String, default: 'Resend code' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['send'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createCountdownButtonMachine, () => ({
      cooldownSeconds: props.cooldownSeconds,
      disabled: props.disabled,
      onSend: () => emit('send'),
    }));

    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'countdown-button',
          'data-part': 'root',
          disabled: snapshot.value.disabled,
          onClick: () => send({ type: 'PRESS' }),
        },
        snapshot.value.coolingDown
          ? `Retry in ${snapshot.value.remainingSeconds}s`
          : props.idleLabel
      );
  },
});
