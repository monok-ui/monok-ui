import { defineComponent, h } from 'vue';
import {
  createCountdownButtonMachine,
  createUndoToastMachine,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkUndoToast = defineComponent({
  name: 'MkUndoToast',
  props: {
    gracePeriodMs: { type: Number, default: 5000 },
    undoLabel: { type: String, default: 'Undo' },
  },
  emits: ['commit', 'undo'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createUndoToastMachine, () => ({
      gracePeriodMs: props.gracePeriodMs,
      onCommit: (id: string) => emit('commit', id),
      onUndo: (id: string) => emit('undo', id),
    }));

    return () => {
      if (!snapshot.value.active) return null;
      const activeId = snapshot.value.active.id;
      return h('div', { role: 'status', 'aria-live': 'polite', 'data-scope': 'undo-toast', 'data-part': 'root' }, [
        h('span', { 'data-part': 'label' }, snapshot.value.active.label),
        h(
          'button',
          { type: 'button', 'data-part': 'undo', onClick: () => send({ type: 'UNDO', id: activeId }) },
          props.undoLabel
        ),
      ]);
    };
  },
});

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
