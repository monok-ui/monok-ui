import { defineComponent, h, type PropType } from 'vue';
import { createTagInputMachine } from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkTagInput = defineComponent({
  name: 'MkTagInput',
  props: {
    defaultTags: { type: Array as PropType<string[]>, default: undefined },
    maxTags: { type: Number, default: undefined },
    allowDuplicates: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    delimiters: { type: Array as PropType<string[]>, default: () => [',', ';'] },
    placeholder: { type: String, default: 'Add tag…' },
    ariaLabel: { type: String, default: 'Tags' },
  },
  emits: ['tagsChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createTagInputMachine, () => ({
      defaultTags: props.defaultTags,
      maxTags: props.maxTags,
      allowDuplicates: props.allowDuplicates,
      disabled: props.disabled,
      delimiters: props.delimiters,
      onTagsChange: (tags: string[]) => emit('tagsChange', tags),
    }));

    return () =>
      h(
        'div',
        {
          'data-scope': 'tag-input',
          'data-part': 'root',
          style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' },
        },
        [
          ...snapshot.value.tags.map((tag) =>
            h('span', { key: tag, 'data-part': 'tag', style: { display: 'inline-flex', gap: '4px' } }, [
              h('span', tag),
              h(
                'button',
                {
                  type: 'button',
                  'data-part': 'remove',
                  disabled: snapshot.value.disabled,
                  'aria-label': `Remove ${tag}`,
                  onClick: () => send({ type: 'REMOVE_TAG', tag }),
                },
                '×'
              ),
            ])
          ),
          h('input', {
            type: 'text',
            'data-part': 'input',
            'aria-label': props.ariaLabel,
            placeholder: snapshot.value.atLimit ? '' : props.placeholder,
            disabled: snapshot.value.disabled || snapshot.value.atLimit,
            value: snapshot.value.draft,
            onInput: (e: Event) =>
              send({ type: 'CHANGE_DRAFT', value: (e.target as HTMLInputElement).value }),
            onKeydown: (e: KeyboardEvent) => {
              if (isImeComposing(e)) return;
              if (e.key === 'Enter' || props.delimiters.includes(e.key)) {
                if (snapshot.value.draft.trim().length > 0) {
                  e.preventDefault();
                  send({ type: 'COMMIT' });
                }
              } else if (e.key === 'Backspace' && snapshot.value.draft.length === 0) {
                send({ type: 'REMOVE_LAST' });
              }
            },
          }),
        ]
      );
  },
});
