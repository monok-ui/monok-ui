import { defineComponent, h, useId, type PropType } from 'vue';
import { createFieldsetMachine, isAllowedOrigin } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkFieldsetGroup = defineComponent({
  name: 'MkFieldsetGroup',
  props: {
    legend: { type: String, required: true },
    description: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const legendId = useId();
    const { snapshot } = useMachine(
      () =>
        createFieldsetMachine({
          disabled: props.disabled,
          readOnly: props.readOnly,
          required: props.required,
          invalid: props.invalid,
          legendId,
          descriptionId: props.description ? `${legendId}-desc` : undefined,
          errorId: props.invalid && props.errorMessage ? `${legendId}-err` : undefined,
        }),
      () => ({
        disabled: props.disabled,
        readOnly: props.readOnly,
        required: props.required,
        invalid: props.invalid,
        legendId,
        descriptionId: props.description ? `${legendId}-desc` : undefined,
        errorId: props.invalid && props.errorMessage ? `${legendId}-err` : undefined,
      }),
    );

    return () => {
      const s = snapshot.value;
      return h(
        'div',
        {
          role: s.role,
          'aria-labelledby': s.ariaLabelledBy,
          'aria-describedby': s.ariaDescribedBy,
          'aria-invalid': s.ariaInvalid,
          'aria-disabled': s.ariaDisabled,
          'data-scope': 'fieldset',
          'data-part': 'root',
          'data-disabled': s.disabled ? 'true' : undefined,
          'data-invalid': s.invalid ? 'true' : undefined,
        },
        [
          h('div', { id: legendId, 'data-scope': 'fieldset', 'data-part': 'legend' }, [
            props.legend,
            s.required ? h('span', { 'aria-hidden': 'true' }, ' *') : null,
          ]),
          props.description
            ? h('p', { id: `${legendId}-desc`, 'data-scope': 'fieldset', 'data-part': 'description' }, props.description)
            : null,
          h('div', { 'data-scope': 'fieldset', 'data-part': 'content' }, slots.default?.()),
          props.invalid && props.errorMessage
            ? h('p', { id: `${legendId}-err`, 'data-scope': 'fieldset', 'data-part': 'error', role: 'alert' }, props.errorMessage)
            : null,
        ],
      );
    };
  },
});

export const MkOriginTrustBadge = defineComponent({
  name: 'MkOriginTrustBadge',
  props: {
    origin: { type: String, required: true },
    allowlist: { type: Array as PropType<readonly string[]>, required: true },
  },
  setup(props) {
    return () => {
      const allowed = isAllowedOrigin(props.origin, props.allowlist);
      return h(
        'span',
        {
          'data-scope': 'safe-origin',
          'data-part': 'root',
          'data-allowed': allowed ? 'true' : 'false',
        },
        allowed ? 'Trusted origin' : 'Untrusted origin',
      );
    };
  },
});
