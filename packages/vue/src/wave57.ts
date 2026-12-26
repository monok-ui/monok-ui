import { defineComponent, h, type PropType } from 'vue';
import { computeQuotaPercent, formatBytes, type ByteStandard } from '@monok-ui/core';

export const MkFileSizeLabel = defineComponent({
  name: 'MkFileSizeLabel',
  props: {
    bytes: { type: Number, required: true },
    standard: { type: String as PropType<ByteStandard>, default: 'iec' },
    decimals: { type: Number, default: 1 },
  },
  setup(props) {
    return () =>
      h(
        'span',
        { 'data-scope': 'file-size', 'data-part': 'root' },
        formatBytes(props.bytes, { standard: props.standard, decimals: props.decimals })
      );
  },
});

export const MkStorageQuotaSummary = defineComponent({
  name: 'MkStorageQuotaSummary',
  props: {
    label: { type: String, required: true },
    usedBytes: { type: Number, required: true },
    totalBytes: { type: Number, required: true },
    standard: { type: String as PropType<ByteStandard>, default: 'iec' },
  },
  setup(props) {
    return () => {
      const pct = computeQuotaPercent(props.usedBytes, props.totalBytes);
      return h('div', { 'data-scope': 'storage-quota', 'data-part': 'root' }, [
        h(
          'span',
          null,
          `${props.label}: ${formatBytes(props.usedBytes, { standard: props.standard })} / ${formatBytes(props.totalBytes, { standard: props.standard })} (${pct}%)`
        ),
        h(
          'div',
          {
            role: 'progressbar',
            'aria-label': props.label,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': pct,
            'data-part': 'track',
          },
          [h('div', { 'data-part': 'fill', style: { '--mk-quota-pct': `${pct}%` } })]
        ),
      ]);
    };
  },
});
