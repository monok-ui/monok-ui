import { defineComponent, h, type PropType } from 'vue';
import { parseHstsHeader, splitHighlightSegments } from '@monok-ui/core';

export const MkHighlightText = defineComponent({
  name: 'MkHighlightText',
  props: {
    text: { type: String, required: true },
    query: { type: [String, Array] as PropType<string | readonly string[]>, required: true },
    caseSensitive: { type: Boolean, default: false },
    wholeWord: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      const segments = splitHighlightSegments(props.text, props.query, {
        caseSensitive: props.caseSensitive,
        wholeWord: props.wholeWord,
      });
      return h(
        'span',
        { 'data-scope': 'highlight-match', 'data-part': 'root' },
        segments.map((seg, i) =>
          seg.matched
            ? h('mark', { key: i, 'data-scope': 'highlight-match', 'data-part': 'mark' }, seg.text)
            : seg.text,
        ),
      );
    };
  },
});

export const MkHstsStatusBadge = defineComponent({
  name: 'MkHstsStatusBadge',
  props: {
    header: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const policy = parseHstsHeader(props.header);
      const status = !policy
        ? 'invalid'
        : policy.preloadEligible
          ? 'preload'
          : policy.maxAge > 0
            ? 'active'
            : 'disabled';
      const label = !policy
        ? 'Invalid HSTS'
        : policy.preloadEligible
          ? `HSTS Preload (${policy.maxAge}s)`
          : `HSTS (${policy.maxAge}s)`;
      return h(
        'span',
        {
          'data-scope': 'hsts-header',
          'data-part': 'root',
          'data-status': status,
          'data-preload': policy?.preloadEligible ? 'true' : 'false',
        },
        label,
      );
    };
  },
});
