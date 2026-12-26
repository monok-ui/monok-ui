import { defineComponent, h, type PropType } from 'vue';
import { compileJsonPointer, resolveExternalLinkRel } from '@monok-ui/core';

export const MkJsonPathPill = defineComponent({
  name: 'MkJsonPathPill',
  props: {
    tokens: { type: Array as PropType<ReadonlyArray<string>>, required: true },
  },
  setup(props) {
    return () =>
      h('code', { 'data-scope': 'json-path', 'data-part': 'root' }, compileJsonPointer(props.tokens) || '(root)');
  },
});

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
