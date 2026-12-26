import { defineComponent, h, type PropType } from 'vue';
import { splitHighlightSegments } from '@monok-ui/core';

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
