import { defineComponent, h, type PropType } from 'vue';
import { classifyHttpStatus, formatObjectPosition, type FocalPoint } from '@monok-ui/core';

export const MkHttpStatusBadge = defineComponent({
  name: 'MkHttpStatusBadge',
  props: {
    code: { type: Number, required: true },
  },
  setup(props) {
    return () => {
      const info = classifyHttpStatus(props.code);
      return h(
        'span',
        {
          'data-scope': 'http-status',
          'data-part': 'root',
          'data-class': info?.statusClass ?? 'invalid',
          'data-retryable': info?.isRetryable ? 'true' : 'false',
        },
        info ? `${info.code} (${info.statusClass})` : 'Invalid status',
      );
    };
  },
});

export const MkFocalFrame = defineComponent({
  name: 'MkFocalFrame',
  props: {
    focal: { type: Object as PropType<FocalPoint>, default: () => ({ x: 0.5, y: 0.5 }) },
    aspectRatio: { type: String, default: '16 / 9' },
  },
  setup(props, { slots }) {
    return () => {
      const pos = formatObjectPosition(props.focal);
      return h(
        'div',
        {
          'data-scope': 'aspect-crop',
          'data-part': 'root',
          'data-object-position': pos,
          style: { aspectRatio: props.aspectRatio },
        },
        slots.default?.(),
      );
    };
  },
});
