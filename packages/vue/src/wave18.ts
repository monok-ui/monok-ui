import { computed, defineComponent, h, type PropType } from 'vue';
import { normalizeErrorSummary, type ErrorSummaryItem } from '@monok-ui/core';
import { focusFieldById } from '@monok-ui/dom';

export const MkErrorSummary = defineComponent({
  name: 'MkErrorSummary',
  props: {
    errors: { type: Array as PropType<ErrorSummaryItem[]>, required: true },
    title: { type: String, default: 'There is a problem' },
  },
  emits: ['selectField'],
  setup(props, { emit }) {
    const valid = computed(() => normalizeErrorSummary(props.errors));
    return () => {
      if (valid.value.length === 0) return null;
      return h(
        'div',
        {
          'data-scope': 'error-summary',
          'data-part': 'root',
          role: 'alert',
          tabindex: -1,
        },
        [
          h('h2', { 'data-part': 'title' }, props.title),
          h(
            'ul',
            { 'data-part': 'list' },
            valid.value.map((item) =>
              h('li', { key: `${item.fieldId}:${item.message}`, 'data-part': 'item' }, [
                h(
                  'a',
                  {
                    href: `#${item.fieldId}`,
                    'data-part': 'link',
                    onClick: (e: Event) => {
                      e.preventDefault();
                      focusFieldById(item.fieldId);
                      emit('selectField', item.fieldId);
                    },
                  },
                  item.label ? `${item.label}: ${item.message}` : item.message
                ),
              ])
            )
          ),
        ]
      );
    };
  },
});
