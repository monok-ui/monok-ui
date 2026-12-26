import { defineComponent, h } from 'vue';
import { resolveExternalLinkRel } from '@monok-ui/core';

export const MkExternalLink = defineComponent({
  name: 'MkExternalLink',
  props: {
    href: { type: String, required: true },
    target: { type: String, default: '_blank' },
    rel: { type: String, default: undefined },
    stripReferrer: { type: Boolean, default: false },
    ugc: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'a',
        {
          'data-scope': 'external-link',
          'data-part': 'root',
          href: props.href,
          target: props.target,
          rel: resolveExternalLinkRel({
            target: props.target,
            existingRel: props.rel,
            stripReferrer: props.stripReferrer,
            ugc: props.ugc,
          }),
        },
        slots.default?.()
      );
  },
});
