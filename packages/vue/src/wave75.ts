import { defineComponent, h, type PropType } from 'vue';
import { parseByteRangeHeader, resolveProgressLabel } from '@monok-ui/core';

export const MkProgressStatusBar = defineComponent({
  name: 'MkProgressStatusBar',
  props: {
    label: { type: String, required: true },
    value: { type: Number as PropType<number | null>, default: undefined },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    indeterminate: { type: Boolean, default: false },
    unit: { type: String, default: '%' },
  },
  setup(props) {
    return () => {
      const s = resolveProgressLabel({
        value: props.value,
        min: props.min,
        max: props.max,
        indeterminate: props.indeterminate,
        unit: props.unit,
      });
      return h(
        'div',
        { 'data-scope': 'progress-label', 'data-part': 'root', 'data-indeterminate': s.indeterminate ? 'true' : 'false' },
        [
          h('div', { 'data-scope': 'progress-label', 'data-part': 'header' }, [
            h('span', { 'data-scope': 'progress-label', 'data-part': 'label' }, props.label),
            s.ariaValueText ? h('span', { 'data-scope': 'progress-label', 'data-part': 'value' }, s.ariaValueText) : null,
          ]),
          h(
            'div',
            {
              role: s.role,
              'aria-label': props.label,
              'aria-valuenow': s.ariaValueNow,
              'aria-valuemin': s.ariaValueMin,
              'aria-valuemax': s.ariaValueMax,
              'aria-valuetext': s.ariaValueText,
              'data-scope': 'progress-label',
              'data-part': 'track',
            },
            [
              h('div', {
                'data-scope': 'progress-label',
                'data-part': 'fill',
                style: s.percent !== null ? { inlineSize: `${s.percent}%` } : undefined,
              }),
            ],
          ),
        ],
      );
    };
  },
});

export const MkRangeHeaderBadge = defineComponent({
  name: 'MkRangeHeaderBadge',
  props: {
    header: { type: String, required: true },
    totalLength: { type: Number, required: true },
  },
  setup(props) {
    return () => {
      const resolved = parseByteRangeHeader(props.header, props.totalLength);
      return h(
        'span',
        { 'data-scope': 'range-header', 'data-part': 'root', 'data-valid': resolved ? 'true' : 'false' },
        resolved ? resolved.contentRange : '416 Range Not Satisfiable',
      );
    };
  },
});
