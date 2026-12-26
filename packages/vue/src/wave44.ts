import { defineComponent, h, type PropType } from 'vue';
import {
  createConfirmQueueMachine,
  createStepperFormMachine,
  type StepperFormStep,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkConfirmQueueHost = defineComponent({
  name: 'MkConfirmQueueHost',
  emits: ['resolve'],
  setup(_props, { emit }) {
    const { snapshot, send } = useMachine(createConfirmQueueMachine, () => ({
      onResolve: (id: string, confirmed: boolean) => emit('resolve', { id, confirmed }),
    }));

    return () => {
      const active = snapshot.value.active;
      if (!active) return null;
      return h('div', { role: 'alertdialog', 'aria-modal': 'true', 'data-scope': 'confirm-queue', 'data-part': 'root' }, [
        h('h3', { 'data-part': 'title' }, active.title),
        h('div', { 'data-part': 'actions' }, [
          h('button', { type: 'button', onClick: () => send({ type: 'CANCEL' }) }, active.cancelLabel ?? 'Cancel'),
          h('button', { type: 'button', onClick: () => send({ type: 'CONFIRM' }) }, active.confirmLabel ?? 'Confirm'),
        ]),
      ]);
    };
  },
});

export const MkStepperForm = defineComponent({
  name: 'MkStepperForm',
  props: {
    steps: { type: Array as PropType<StepperFormStep[]>, required: true },
    linear: { type: Boolean, default: true },
  },
  emits: ['stepChange', 'complete'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createStepperFormMachine, () => ({
      steps: props.steps,
      linear: props.linear,
      onStepChange: (index: number, stepId: string) => emit('stepChange', { index, stepId }),
      onComplete: () => emit('complete'),
    }));

    return () =>
      h('section', { 'data-scope': 'stepper-form', 'data-part': 'root' }, [
        h(
          'ol',
          { 'data-part': 'steps' },
          snapshot.value.steps.map((step, idx) =>
            h('li', { key: step.id, 'data-part': 'step' }, [
              h('button', { type: 'button', onClick: () => send({ type: 'GO_TO', index: idx }) }, step.title),
            ])
          )
        ),
        h('div', { 'data-part': 'footer' }, [
          h('button', { type: 'button', disabled: !snapshot.value.canPrev, onClick: () => send({ type: 'PREV' }) }, 'Back'),
          h('button', { type: 'button', disabled: !snapshot.value.canNext, onClick: () => send({ type: 'NEXT' }) }, 'Next'),
        ]),
      ]);
  },
});
