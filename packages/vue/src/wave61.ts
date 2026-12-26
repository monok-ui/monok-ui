import { defineComponent, h } from 'vue';
import { computePageSlice } from '@monok-ui/core';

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
