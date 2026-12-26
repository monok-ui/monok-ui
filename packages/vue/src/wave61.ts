import { defineComponent, h } from 'vue';
import { computePageSlice, slugify } from '@monok-ui/core';

export const MkSlugPreviewBadge = defineComponent({
  name: 'MkSlugPreviewBadge',
  props: {
    source: { type: String, required: true },
    prefix: { type: String, default: '/' },
    maxLength: { type: Number, default: 64 },
  },
  setup(props) {
    return () =>
      h('span', { 'data-scope': 'slug-preview', 'data-part': 'root' }, `${props.prefix}${slugify(props.source, props.maxLength)}`);
  },
});

export const MkPageSliceReadout = defineComponent({
  name: 'MkPageSliceReadout',
  props: {
    total: { type: Number, required: true },
    page: { type: Number, default: 1 },
    pageSize: { type: Number, default: 10 },
  },
  setup(props) {
    return () => {
      const slice = computePageSlice({ total: props.total, page: props.page, pageSize: props.pageSize });
      const label = slice.rangeEnd === 0 ? '0 of 0' : `${slice.rangeStart}–${slice.rangeEnd} of ${props.total}`;
      return h('span', { 'data-scope': 'page-slice', 'data-part': 'root' }, label);
    };
  },
});
