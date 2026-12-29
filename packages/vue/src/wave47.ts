import { defineComponent, h, type PropType } from 'vue';
import { createJsonTreeMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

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
