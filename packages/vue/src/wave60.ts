import { defineComponent, h, type PropType } from 'vue';
import { maskEmail, maskLast4, maskSecret } from '@monok-ui/core';

export type VueMaskKind = 'last4' | 'email' | 'secret';

export const MkMaskedValueText = defineComponent({
  name: 'MkMaskedValueText',
  props: {
    value: { type: String, required: true },
    kind: { type: String as PropType<VueMaskKind>, default: 'secret' },
    revealed: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      const display = props.revealed
        ? props.value
        : props.kind === 'last4'
          ? maskLast4(props.value)
          : props.kind === 'email'
            ? maskEmail(props.value)
            : maskSecret(props.value);
      return h('span', { 'data-scope': 'masked-value', 'data-part': 'root', 'data-kind': props.kind }, display);
    };
  },
});

export const MkQueueStatusPill = defineComponent({
  name: 'MkQueueStatusPill',
  props: {
    completedCount: { type: Number, required: true },
    totalCount: { type: Number, required: true },
    failedCount: { type: Number, default: 0 },
  },
  setup(props) {
    return () =>
      h(
        'span',
        {
          'data-scope': 'queue-status',
          'data-part': 'root',
          'data-has-failures': props.failedCount > 0 ? 'true' : 'false',
          role: 'status',
        },
        `${props.completedCount}/${props.totalCount} done${props.failedCount > 0 ? ` · ${props.failedCount} failed` : ''}`
      );
  },
});
