import { defineComponent, h, type PropType } from 'vue';
import {
  createListboxMachine,
  createQrCardMachine,
  type ListboxOption,
  type ListboxSelectionMode,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkListbox = defineComponent({
  name: 'MkListbox',
  props: {
    items: { type: Array as PropType<ListboxOption[]>, required: true },
    selectionMode: { type: String as PropType<ListboxSelectionMode>, default: 'single' },
    ariaLabel: { type: String, default: 'Options' },
  },
  emits: ['selectionChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createListboxMachine, () => ({
      items: props.items,
      selectionMode: props.selectionMode,
      onSelectionChange: (ids: readonly string[]) => emit('selectionChange', ids),
    }));

    return () =>
      h(
        'div',
        {
          role: 'listbox',
          tabindex: 0,
          'aria-label': props.ariaLabel,
          'aria-multiselectable': snapshot.value.selectionMode === 'multiple' ? 'true' : undefined,
          'data-scope': 'listbox',
          'data-part': 'root',
          onKeydown: (event: KeyboardEvent) => {
            if (isImeComposing(event)) return;
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              send({ type: 'MOVE', direction: 'next', shiftKey: event.shiftKey });
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              send({ type: 'MOVE', direction: 'prev', shiftKey: event.shiftKey });
            } else if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              send({ type: 'TOGGLE' });
            }
          },
        },
        snapshot.value.items.map((item) =>
          h(
            'div',
            {
              key: item.id,
              role: 'option',
              'aria-selected': snapshot.value.selectedIds.includes(item.id),
              'data-part': 'option',
              onClick: () => send({ type: 'TOGGLE', id: item.id }),
            },
            item.label
          )
        )
      );
  },
});

export const MkQrCard = defineComponent({
  name: 'MkQrCard',
  props: {
    value: { type: String, required: true },
    title: { type: String, default: 'Verification Pass' },
    ttlSeconds: { type: Number, default: undefined },
  },
  emits: ['refresh', 'boostChange'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createQrCardMachine, () => ({
      value: props.value,
      ttlSeconds: props.ttlSeconds,
      onRefresh: () => emit('refresh'),
      onBoostChange: (boosted: boolean) => emit('boostChange', boosted),
    }));

    return () =>
      h('section', { 'data-scope': 'qr-card', 'data-part': 'root', 'data-status': snapshot.value.status }, [
        h('header', { 'data-part': 'header' }, [h('span', { 'data-part': 'title' }, props.title)]),
        h('div', { 'data-part': 'slot' }, slots.default?.()),
        h('div', { 'data-part': 'actions' }, [
          h(
            'button',
            {
              type: 'button',
              'data-part': 'boost',
              'aria-pressed': snapshot.value.brightnessBoosted,
              onClick: () => send({ type: 'TOGGLE_BOOST' }),
            },
            snapshot.value.brightnessBoosted ? 'Restore Brightness' : 'Boost Brightness'
          ),
          h('button', { type: 'button', 'data-part': 'refresh', onClick: () => send({ type: 'REQUEST_REFRESH' }) }, 'Refresh'),
        ]),
      ]);
  },
});
