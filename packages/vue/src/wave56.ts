import { defineComponent, h, type PropType } from 'vue';
import { createStepperNavMachine, type StepperNavItem } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkDeepLinkPreviewBadge = defineComponent({
  name: 'MkDeepLinkPreviewBadge',
  props: {
    scheme: { type: String, default: '' },
    path: { type: String, default: '/' },
    isValid: { type: Boolean, default: true },
    rejectionReason: { type: String, default: '' },
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-scope': 'deeplink-badge', 'data-part': 'root', 'data-valid': props.isValid ? 'true' : 'false' },
        props.isValid ? `${props.scheme}://${props.path}` : `Blocked (${props.rejectionReason || 'invalid'})`
      );
  },
});

export const MkStepperNavBar = defineComponent({
  name: 'MkStepperNavBar',
  props: {
    steps: { type: Array as PropType<StepperNavItem[]>, default: () => [] },
    initialIndex: { type: Number, default: 0 },
    linear: { type: Boolean, default: false },
  },
  emits: ['stepChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createStepperNavMachine, () => ({
      steps: props.steps,
      initialIndex: props.initialIndex,
      linear: props.linear,
      onStepChange: (index: number, id: string) => emit('stepChange', { index, id }),
    }));

    return () =>
      h(
        'nav',
        { 'aria-label': 'Steps', 'data-scope': 'stepper-nav', 'data-part': 'root' },
        props.steps.map((step, index) =>
          h(
            'button',
            {
              key: step.id,
              type: 'button',
              'data-part': 'step',
              disabled: step.disabled,
              'aria-current': snapshot.value.currentIndex === index ? 'step' : undefined,
              onClick: () => send({ type: 'GO_TO', index }),
            },
            step.label
          )
        )
      );
  },
});
