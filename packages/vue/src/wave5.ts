import { defineComponent, h, type PropType } from 'vue';

export const MkStatistic = defineComponent({
  name: 'MkStatistic',
  props: {
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    delta: { type: String, default: undefined },
    trend: { type: String as PropType<'up' | 'down' | 'flat'>, default: 'flat' },
  },
  setup(props) {
    return () =>
      h('div', { 'data-scope': 'stat', 'data-part': 'root', style: { display: 'flex', flexDirection: 'column', gap: '4px' } }, [
        h('span', { style: { fontSize: '12px', opacity: 0.68 } }, props.label),
        h('strong', { style: { fontSize: '24px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' } }, String(props.value)),
        props.delta ? h('span', { 'data-trend': props.trend, style: { fontSize: '12px', fontWeight: 600 } }, props.delta) : null,
      ]);
  },
});

export const MkScrollArea = defineComponent({
  name: 'MkScrollArea',
  props: {
    maxHeight: { type: [String, Number], default: 280 },
    ariaLabel: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h(
        'div',
        {
          'data-scope': 'scroll-area',
          'data-part': 'root',
        },
        [
          h(
            'div',
            {
              'data-part': 'viewport',
              role: props.ariaLabel ? 'region' : undefined,
              'aria-label': props.ariaLabel,
              tabindex: 0,
              style: {
                maxHeight: typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight,
                overflow: 'auto',
                scrollbarWidth: 'thin',
              },
            },
            slots.default?.()
          ),
        ]
      );
  },
});
