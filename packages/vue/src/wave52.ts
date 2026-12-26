import { defineComponent, h, type PropType } from 'vue';
import { createActionBarMachine } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface VueActionBarAction {
  id: string;
  label: string;
  destructive?: boolean;
}

export const MkSelectionActionBar = defineComponent({
  name: 'MkSelectionActionBar',
  props: {
    selectedCount: { type: Number, required: true },
    actions: { type: Array as PropType<VueActionBarAction[]>, default: () => [] },
  },
  emits: ['action', 'clear'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createActionBarMachine, () => ({
      selectedCount: props.selectedCount,
      onAction: (id: string) => emit('action', id),
      onClear: () => emit('clear'),
    }));

    return () => {
      if (!snapshot.value.open) return null;
      return h('div', { role: 'toolbar', 'data-scope': 'action-bar', 'data-part': 'root' }, [
        h('span', { 'data-part': 'count' }, `${snapshot.value.selectedCount} selected`),
        h('div', { 'data-part': 'actions' }, [
          ...props.actions.map((action) =>
            h(
              'button',
              {
                key: action.id,
                type: 'button',
                disabled: snapshot.value.busyActionId !== null,
                onClick: () => send({ type: 'RUN_ACTION', actionId: action.id }),
              },
              action.label
            )
          ),
          h('button', { type: 'button', onClick: () => send({ type: 'CLEAR' }) }, 'Clear'),
        ]),
      ]);
    };
  },
});

export const MkA11yStatusBadge = defineComponent({
  name: 'MkA11yStatusBadge',
  props: {
    reduceMotionEnabled: { type: Boolean, default: false },
    screenReaderEnabled: { type: Boolean, default: false },
    prefersLargeText: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      const flags: string[] = [];
      if (props.screenReaderEnabled) flags.push('Screen Reader');
      if (props.reduceMotionEnabled) flags.push('Reduced Motion');
      if (props.prefersLargeText) flags.push('Large Text');
      return h('span', { 'data-scope': 'a11y-badge', 'data-part': 'root' }, flags.length > 0 ? flags.join(' · ') : 'Default A11y');
    };
  },
});
