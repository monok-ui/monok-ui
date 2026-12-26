import { defineComponent, h } from 'vue';
import { resolveSkeletonA11y } from '@monok-ui/core';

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
