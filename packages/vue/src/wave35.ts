import { defineComponent, h, type PropType } from 'vue';
import { computeProgressCircle } from '@monok-ui/core';

export const MkProgressCircle = defineComponent({
  name: 'MkProgressCircle',
  props: {
    value: { type: Number as PropType<number | null>, default: null },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    sizePx: { type: Number, default: 40 },
    strokeWidthPx: { type: Number, default: 4 },
    ariaLabel: { type: String, default: 'Progress' },
  },
  setup(props) {
    return () => {
      const g = computeProgressCircle({
        value: props.value,
        min: props.min,
        max: props.max,
        sizePx: props.sizePx,
        strokeWidthPx: props.strokeWidthPx,
      });
      const size = Math.max(12, Number.isFinite(props.sizePx) ? props.sizePx : 40);
      const stroke = Math.max(1, Number.isFinite(props.strokeWidthPx) ? props.strokeWidthPx : 4);
      return h(
        'svg',
        {
          role: g.role,
          'aria-label': props.ariaLabel,
          'aria-valuemin': g.min,
          'aria-valuemax': g.max,
          'aria-valuenow': g.valueNow,
          'data-scope': 'progress-circle',
          'data-part': 'root',
          'data-indeterminate': g.indeterminate ? 'true' : undefined,
          width: size,
          height: size,
          viewBox: `0 0 ${size} ${size}`,
        },
        [
          h('circle', {
            'data-part': 'track',
            cx: g.center,
            cy: g.center,
            r: g.radius,
            fill: 'none',
            'stroke-width': stroke,
          }),
          h('circle', {
            'data-part': 'range',
            cx: g.center,
            cy: g.center,
            r: g.radius,
            fill: 'none',
            'stroke-width': stroke,
            'stroke-dasharray': g.circumference,
            'stroke-dashoffset': g.strokeDashoffset,
            'stroke-linecap': 'round',
            transform: `rotate(-90 ${g.center} ${g.center})`,
          }),
        ]
      );
    };
  },
});
