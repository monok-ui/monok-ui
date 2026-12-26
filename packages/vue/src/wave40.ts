import { defineComponent, h, type PropType } from 'vue';
import {
  createFilterBuilderMachine,
  createFloatingPanelMachine,
  type FilterRule,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkFloatingPanel = defineComponent({
  name: 'MkFloatingPanel',
  props: {
    title: { type: String, required: true },
    defaultOpen: { type: Boolean, default: true },
    viewportWidth: { type: Number, default: undefined },
    viewportHeight: { type: Number, default: undefined },
  },
  emits: ['stageChange', 'openChange'],
  setup(props, { emit, slots }) {
    const { snapshot, send } = useMachine(createFloatingPanelMachine, () => ({
      defaultOpen: props.defaultOpen,
      viewportWidth: props.viewportWidth,
      viewportHeight: props.viewportHeight,
      onStageChange: (stage) => emit('stageChange', stage),
      onOpenChange: (open) => emit('openChange', open),
    }));

    return () => {
      if (!snapshot.value.open) return null;
      return h(
        'section',
        {
          role: 'dialog',
          'aria-label': props.title,
          'data-scope': 'floating-panel',
          'data-part': 'root',
          'data-stage': snapshot.value.stage,
          style: {
            insetInlineStart: `${snapshot.value.rect.x}px`,
            insetBlockStart: `${snapshot.value.rect.y}px`,
            inlineSize: `${snapshot.value.rect.width}px`,
          },
        },
        [
          h('header', { 'data-part': 'header' }, [
            h('h3', { 'data-part': 'title' }, props.title),
            h('div', { 'data-part': 'actions' }, [
              snapshot.value.stage !== 'default'
                ? h('button', { type: 'button', onClick: () => send({ type: 'RESTORE' }) }, 'Restore')
                : h('button', { type: 'button', onClick: () => send({ type: 'MAXIMIZE' }) }, 'Maximize'),
              h('button', { type: 'button', onClick: () => send({ type: 'CLOSE' }) }, 'Close'),
            ]),
          ]),
          snapshot.value.stage !== 'minimized' ? h('div', { 'data-part': 'body' }, slots.default?.()) : null,
        ]
      );
    };
  },
});

export const MkFilterBuilder = defineComponent({
  name: 'MkFilterBuilder',
  props: {
    ariaLabel: { type: String, default: 'Active filters' },
    defaultRules: { type: Array as PropType<FilterRule[]>, default: () => [] },
    maxRules: { type: Number, default: undefined },
  },
  emits: ['rulesChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createFilterBuilderMachine, () => ({
      defaultRules: props.defaultRules,
      maxRules: props.maxRules,
      onRulesChange: (rules: FilterRule[]) => emit('rulesChange', rules),
    }));

    return () =>
      h('div', { role: 'group', 'aria-label': props.ariaLabel, 'data-scope': 'filter-builder', 'data-part': 'root' }, [
        h(
          'div',
          { 'data-part': 'chips' },
          snapshot.value.rules.map((rule) =>
            h('span', { key: rule.id, 'data-part': 'chip' }, [
              h('span', null, `${rule.field} ${rule.operator} `),
              h('strong', null, rule.value),
              h(
                'button',
                {
                  type: 'button',
                  'data-part': 'remove',
                  onClick: () => send({ type: 'REMOVE_RULE', id: rule.id }),
                },
                '×'
              ),
            ])
          )
        ),
        snapshot.value.canUndo
          ? h('button', { type: 'button', 'data-part': 'undo', onClick: () => send({ type: 'UNDO_REMOVE' }) }, 'Undo')
          : null,
      ]);
  },
});
