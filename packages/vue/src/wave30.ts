import { computed, defineComponent, h, ref, useId } from 'vue';
import { evaluatePasswordStrength } from '@monok-ui/core';
import { MkMeter } from './wave24.js';

export const MkReadMore = defineComponent({
  name: 'MkReadMore',
  props: {
    text: { type: String, required: true },
    lines: { type: Number, default: 3 },
    expandLabel: { type: String, default: 'Read more' },
    collapseLabel: { type: String, default: 'Collapse' },
    defaultExpanded: { type: Boolean, default: false },
  },
  setup(props) {
    const expanded = ref(props.defaultExpanded);
    const contentId = useId();
    return () =>
      h(
        'div',
        { 'data-scope': 'read-more', 'data-part': 'root', 'data-expanded': String(expanded.value) },
        [
          h(
            'p',
            {
              id: contentId,
              'data-part': 'content',
              style: expanded.value
                ? { margin: 0 }
                : {
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: Math.max(1, Math.floor(props.lines)),
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  },
            },
            props.text
          ),
          h(
            'button',
            {
              type: 'button',
              'data-part': 'trigger',
              'aria-expanded': expanded.value,
              'aria-controls': contentId,
              onClick: () => {
                expanded.value = !expanded.value;
              },
            },
            expanded.value ? props.collapseLabel : props.expandLabel
          ),
        ]
      );
  },
});

export const MkPasswordStrengthMeter = defineComponent({
  name: 'MkPasswordStrengthMeter',
  props: {
    password: { type: String, required: true },
    minLength: { type: Number, default: 8 },
    label: { type: String, default: 'Password strength' },
  },
  setup(props) {
    const result = computed(() => evaluatePasswordStrength(props.password, props.minLength));
    return () =>
      h(
        'div',
        {
          'data-scope': 'password-strength',
          'data-part': 'root',
          'data-level': result.value.level,
          'data-score': result.value.score,
        },
        [
          h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px' } }, [
            h('span', props.label),
            h('strong', { 'data-part': 'level' }, result.value.level),
          ]),
          h(MkMeter, { ...result.value.meterInput, label: props.label }),
        ]
      );
  },
});
