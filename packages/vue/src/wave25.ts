import { computed, defineComponent, h, useId, type PropType } from 'vue';
import {
  computeBreadcrumbItems,
  createTagInputMachine,
  type BreadcrumbItemSpec,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkBreadcrumbs = defineComponent({
  name: 'MkBreadcrumbs',
  props: {
    items: { type: Array as PropType<BreadcrumbItemSpec[]>, required: true },
    maxItems: { type: Number, default: undefined },
    itemsBeforeCollapse: { type: Number, default: 1 },
    itemsAfterCollapse: { type: Number, default: undefined },
    ellipsisLabel: { type: String, default: '…' },
    separator: { type: String, default: '/' },
    ariaLabel: { type: String, default: 'Breadcrumb' },
  },
  emits: ['navigate'],
  setup(props, { emit }) {
    const entries = computed(() =>
      computeBreadcrumbItems(props.items, {
        maxItems: props.maxItems,
        itemsBeforeCollapse: props.itemsBeforeCollapse,
        itemsAfterCollapse: props.itemsAfterCollapse,
        ellipsisLabel: props.ellipsisLabel,
      })
    );

    return () =>
      h('nav', { 'data-scope': 'breadcrumbs', 'data-part': 'root', 'aria-label': props.ariaLabel }, [
        h(
          'ol',
          {
            style: {
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'inline-flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
            },
          },
          entries.value.map((entry, idx) =>
            h(
              'li',
              {
                key: entry.id,
                'data-part': entry.kind === 'ellipsis' ? 'ellipsis' : 'item',
                style: { display: 'inline-flex', alignItems: 'center', gap: '6px' },
              },
              [
                idx > 0
                  ? h('span', { 'data-part': 'separator', 'aria-hidden': 'true' }, props.separator)
                  : null,
                entry.kind === 'ellipsis'
                  ? h('span', { 'aria-label': `${entry.collapsedItems?.length ?? 0} hidden levels` }, entry.label)
                  : entry.isCurrent
                    ? h('span', { 'aria-current': 'page', 'data-part': 'current' }, entry.label)
                    : h(
                        'a',
                        {
                          href: entry.href ?? '#',
                          'data-part': 'link',
                          onClick: (e: Event) => {
                            e.preventDefault();
                            emit('navigate', { id: entry.id, label: entry.label, href: entry.href });
                          },
                        },
                        entry.label
                      ),
              ]
            )
          )
        ),
      ]);
  },
});

export const MkFieldset = defineComponent({
  name: 'MkFieldset',
  props: {
    legend: { type: String, required: true },
    description: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const descId = useId();
    return () =>
      h(
        'fieldset',
        {
          'data-scope': 'fieldset',
          'data-part': 'root',
          disabled: props.disabled,
          'aria-describedby': props.description ? descId : undefined,
        },
        [
          h('legend', { 'data-part': 'legend' }, props.legend),
          props.description
            ? h('p', { id: descId, 'data-part': 'description' }, props.description)
            : null,
          slots.default?.(),
        ]
      );
  },
});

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
