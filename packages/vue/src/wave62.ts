import { defineComponent, h, type PropType } from 'vue';
import { clampRatio, computeMeterStatus, serializeCsvRow } from '@monok-ui/core';

export const MkCsvExportPreview = defineComponent({
  name: 'MkCsvExportPreview',
  props: {
    cells: {
      type: Array as PropType<ReadonlyArray<string | number | boolean | null | undefined>>,
      required: true,
    },
    neutralizeFormulas: { type: Boolean, default: true },
  },
  setup(props) {
    return () =>
      h(
        'code',
        { 'data-scope': 'csv-preview', 'data-part': 'root' },
        serializeCsvRow(props.cells, { neutralizeFormulas: props.neutralizeFormulas })
      );
  },
});

export const MkQuotaRatioBar = defineComponent({
  name: 'MkQuotaRatioBar',
  props: {
    label: { type: String, required: true },
    value: { type: Number, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    low: { type: Number, default: undefined },
    high: { type: Number, default: undefined },
    optimum: { type: Number, default: undefined },
  },
  setup(props) {
    return () => {
      const clamped = clampRatio({ value: props.value, min: props.min, max: props.max });
      const status = computeMeterStatus({
        value: props.value,
        min: props.min,
        max: props.max,
        low: props.low,
        high: props.high,
        optimum: props.optimum,
      });
      return h('div', { 'data-scope': 'quota-ratio', 'data-part': 'root', 'data-status': status }, [
        h(
          'div',
          {
            role: 'meter',
            'aria-label': props.label,
            'aria-valuemin': props.min,
            'aria-valuemax': props.max,
            'aria-valuenow': clamped.value,
            'data-part': 'track',
          },
          [h('div', { 'data-part': 'fill', style: { '--mk-ratio-pct': `${clamped.percent}%` } })]
        ),
      ]);
    };
  },
});
