import { defineComponent, h, type PropType } from 'vue';
import { createButtonGroupMachine, type ButtonGroupOrientation } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkButtonGroup = defineComponent({
  name: 'MkButtonGroup',
  props: {
    ariaLabel: { type: String, required: true },
    orientation: { type: String as PropType<ButtonGroupOrientation>, default: 'horizontal' },
    attached: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    itemCount: { type: Number, default: 0 },
    minTargetPx: { type: Number, default: 32 },
  },
  setup(props, { slots }) {
    const { snapshot } = useMachine(
      () =>
        createButtonGroupMachine({
          orientation: props.orientation,
          attached: props.attached,
          disabled: props.disabled,
          itemCount: props.itemCount,
          minTargetPx: props.minTargetPx,
        }),
      () => ({
        orientation: props.orientation,
        attached: props.attached,
        disabled: props.disabled,
        itemCount: props.itemCount,
        minTargetPx: props.minTargetPx,
      }),
    );

    return () => {
      const s = snapshot.value;
      return h(
        'div',
        {
          'data-scope': 'button-group',
          'data-part': 'root',
          'data-orientation': s.orientation,
          'data-attached': s.attached ? 'true' : 'false',
          'data-disabled': s.disabled ? 'true' : 'false',
          role: s.role,
          'aria-label': props.ariaLabel,
          'aria-disabled': s.disabled || undefined,
        },
        slots.default?.(),
      );
    };
  },
});
