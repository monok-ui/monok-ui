import { computed, defineComponent, h, type PropType } from 'vue';
import {
  createDisclosureGroupMachine,
  createInlineConfirmMachine,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkDisclosureGroup = defineComponent({
  name: 'MkDisclosureGroup',
  props: {
    sections: {
      type: Array as PropType<Array<{ id: string; title: string; content: string }>>,
      required: true,
    },
    allowsMultipleExpanded: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
  },
  emits: ['expandedChange'],
  setup(props, { emit }) {
    const itemIds = computed(() => props.sections.map((s) => s.id));
    const { snapshot, send } = useMachine(createDisclosureGroupMachine, () => ({
      itemIds: itemIds.value,
      allowsMultipleExpanded: props.allowsMultipleExpanded,
      disabled: props.disabled,
      onExpandedChange: (ids: string[]) => emit('expandedChange', ids),
    }));

    return () =>
      h(
        'div',
        { 'data-scope': 'disclosure-group', 'data-part': 'root' },
        props.sections.map((section) => {
          const expanded = snapshot.value.expandedIds.includes(section.id);
          return h('div', { key: section.id, 'data-part': 'item', 'data-expanded': expanded ? 'true' : 'false' }, [
            h('button', {
              type: 'button',
              'data-part': 'trigger',
              disabled: snapshot.value.disabled,
              'aria-expanded': expanded,
              onClick: () => send({ type: 'TOGGLE', id: section.id }),
            }, section.title),
            expanded ? h('div', { 'data-part': 'panel' }, section.content) : null,
          ]);
        })
      );
  },
});

export const MkInlineConfirm = defineComponent({
  name: 'MkInlineConfirm',
  props: {
    idleLabel: { type: String, default: 'Delete' },
    armedLabel: { type: String, default: 'Click again to confirm' },
    confirmedLabel: { type: String, default: 'Deleted' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['confirm'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createInlineConfirmMachine, () => ({
      disabled: props.disabled,
      onConfirm: () => emit('confirm'),
    }));

    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-scope': 'inline-confirm',
          'data-part': 'root',
          'data-phase': snapshot.value.phase,
          'aria-live': 'polite',
          disabled: snapshot.value.disabled || snapshot.value.phase === 'confirmed',
          onClick: () => send({ type: 'PRESS' }),
        },
        snapshot.value.phase === 'armed'
          ? props.armedLabel
          : snapshot.value.phase === 'confirmed'
            ? props.confirmedLabel
            : props.idleLabel
      );
  },
});
