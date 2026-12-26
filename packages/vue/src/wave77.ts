import { defineComponent, h, type PropType } from 'vue';
import { negotiateContentEncoding, resolveSkeletonA11y } from '@monok-ui/core';

export const MkSkeletonBlock = defineComponent({
  name: 'MkSkeletonBlock',
  props: {
    decorative: { type: Boolean, default: true },
    label: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const a11y = resolveSkeletonA11y({ decorative: props.decorative, label: props.label });
      return h('div', {
        role: a11y.role,
        'aria-busy': a11y.ariaBusy,
        'aria-hidden': a11y.ariaHidden,
        'aria-label': a11y.ariaLabel,
        'data-scope': 'skeleton-a11y',
        'data-part': 'root',
        'data-decorative': a11y.decorative ? 'true' : 'false',
      });
    };
  },
});

export const MkEncodingBadge = defineComponent({
  name: 'MkEncodingBadge',
  props: {
    acceptEncoding: { type: String, required: true },
    supported: { type: Array as PropType<readonly string[]>, default: () => ['br', 'gzip', 'identity'] },
  },
  setup(props) {
    return () => {
      const chosen = negotiateContentEncoding(props.acceptEncoding, props.supported);
      return h(
        'span',
        { 'data-scope': 'content-encoding', 'data-part': 'root', 'data-encoding': chosen ?? 'none' },
        chosen ?? '406 Not Acceptable',
      );
    };
  },
});
