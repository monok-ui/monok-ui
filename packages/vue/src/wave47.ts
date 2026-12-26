import { defineComponent, h, type PropType } from 'vue';
import {
  createJsonTreeMachine,
  createSegmentGroupMachine,
  type SegmentGroupItem,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkSegmentGroup = defineComponent({
  name: 'MkSegmentGroup',
  props: {
    items: { type: Array as PropType<SegmentGroupItem[]>, required: true },
    defaultValue: { type: String, default: undefined },
    orientation: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
    dir: { type: String as PropType<'ltr' | 'rtl'>, default: 'ltr' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['valueChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createSegmentGroupMachine, () => ({
      items: props.items,
      defaultValue: props.defaultValue,
      orientation: props.orientation,
      dir: props.dir,
      disabled: props.disabled,
      onValueChange: (val: string) => emit('valueChange', val),
    }));

    return () =>
      h(
        'div',
        {
          role: 'radiogroup',
          dir: snapshot.value.dir,
          'data-scope': 'segment-group',
          'data-part': 'root',
          onKeydown: (event: KeyboardEvent) => {
            if (isImeComposing(event)) return;
            if (
              event.key === 'ArrowLeft' ||
              event.key === 'ArrowRight' ||
              event.key === 'ArrowUp' ||
              event.key === 'ArrowDown' ||
              event.key === 'Home' ||
              event.key === 'End'
            ) {
              event.preventDefault();
              send({ type: 'KEY', key: event.key });
            }
          },
        },
        snapshot.value.items.map((item) =>
          h(
            'button',
            {
              key: item.value,
              type: 'button',
              role: 'radio',
              'aria-checked': snapshot.value.value === item.value,
              disabled: snapshot.value.disabled || item.disabled,
              'data-part': 'item',
              onClick: () => send({ type: 'SELECT', value: item.value }),
            },
            item.label
          )
        )
      );
  },
});

export const MkJsonTreeView = defineComponent({
  name: 'MkJsonTreeView',
  props: {
    data: { type: null as unknown as PropType<unknown>, required: true },
    maxDepth: { type: Number, default: 6 },
  },
  setup(props) {
    const { snapshot, send } = useMachine(createJsonTreeMachine, () => ({
      data: props.data,
      maxDepth: props.maxDepth,
    }));

    return () =>
      h('div', { role: 'tree', 'data-scope': 'json-tree', 'data-part': 'root' }, [
        h('div', { 'data-part': 'controls' }, [
          h('button', { type: 'button', onClick: () => send({ type: 'EXPAND_ALL' }) }, 'Expand all'),
          h('button', { type: 'button', onClick: () => send({ type: 'COLLAPSE_ALL' }) }, 'Collapse all'),
        ]),
        ...snapshot.value.visibleNodes.map((node) =>
          h(
            'div',
            {
              key: node.path,
              role: 'treeitem',
              'data-part': 'node',
              style: { paddingInlineStart: `${node.depth * 14 + 6}px` },
            },
            [
              node.expandable
                ? h('button', { type: 'button', onClick: () => send({ type: 'TOGGLE', path: node.path }) }, node.key)
                : h('span', null, node.key),
              ' ',
              h('code', null, node.summary),
            ]
          )
        ),
      ]);
  },
});
