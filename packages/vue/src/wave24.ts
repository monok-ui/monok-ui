import { computed, defineComponent, h } from 'vue';
import { computeMeterState } from '@monok-ui/core';
import { useMonokI18n } from './i18n.js';

export * from './i18n.js';

export const MkMeter = defineComponent({
  name: 'MkMeter',
  props: {
    value: { type: Number, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 1 },
    low: { type: Number, default: undefined },
    high: { type: Number, default: undefined },
    optimum: { type: Number, default: undefined },
    label: { type: String, default: undefined },
  },
  setup(props) {
    const i18n = useMonokI18n();
    const state = computed(() =>
      computeMeterState({
        value: props.value,
        min: props.min,
        max: props.max,
        low: props.low,
        high: props.high,
        optimum: props.optimum,
      })
    );
    return () => {
      const s = state.value;
      const statusLabel =
        s.status === 'optimum'
          ? i18n.t('meterOptimum')
          : s.value > s.high
            ? i18n.t('meterHigh')
            : i18n.t('meterLow');
      return h(
        'div',
        {
          role: 'meter',
          'data-scope': 'meter',
          'data-part': 'root',
          'data-status': s.status,
          'aria-label': props.label,
          'aria-valuemin': s.min,
          'aria-valuemax': s.max,
          'aria-valuenow': s.value,
          'aria-valuetext': `${s.percent}% (${statusLabel})`,
        },
        [
          h(
            'div',
            {
              'data-part': 'track',
              style: { inlineSize: '100%', blockSize: '8px', borderRadius: '999px', overflow: 'hidden' },
            },
            [
              h('div', {
                'data-part': 'indicator',
                'data-status': s.status,
                style: { inlineSize: `${s.percent}%`, blockSize: '100%', borderRadius: '999px' },
              }),
            ]
          ),
        ]
      );
    };
  },
});
