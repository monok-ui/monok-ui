import {
  computed,
  defineComponent,
  h,
  type PropType,
} from 'vue';
import {
  computeMeterState,
  createReorderMachine,
  type ReorderItemSpec,
  type ReorderMoveDetails,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { useMachine } from './use-machine.js';

export * from './i18n.js';

export const MkMeter = defineComponent({
  name: 'MkMeter',
  props: {
    value: { type: Number, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 1 },
    low: { type: Number, default: undefined },
    high: { type: Number, default: undefined },
    optimum: { type: Number, default: undefined },
    label: { type: String, default: undefined },
  },
  setup(props) {
    const i18n = useMonokI18n();
    const state = computed(() =>
      computeMeterState({
        value: props.value,
        min: props.min,
        max: props.max,
        low: props.low,
        high: props.high,
        optimum: props.optimum,
      })
    );
    return () => {
      const s = state.value;
      const statusLabel =
        s.status === 'optimum'
          ? i18n.t('meterOptimum')
          : s.value > s.high
            ? i18n.t('meterHigh')
            : i18n.t('meterLow');
      return h(
        'div',
        {
          role: 'meter',
          'data-scope': 'meter',
          'data-part': 'root',
          'data-status': s.status,
          'aria-label': props.label,
          'aria-valuemin': s.min,
          'aria-valuemax': s.max,
          'aria-valuenow': s.value,
          'aria-valuetext': `${s.percent}% (${statusLabel})`,
        },
        [
          h(
            'div',
            {
              'data-part': 'track',
              style: { inlineSize: '100%', blockSize: '8px', borderRadius: '999px', overflow: 'hidden' },
            },
            [
              h('div', {
                'data-part': 'indicator',
                'data-status': s.status,
                style: { inlineSize: `${s.percent}%`, blockSize: '100%', borderRadius: '999px' },
              }),
            ]
          ),
        ]
      );
    };
  },
});

export const MkReorderableList = defineComponent({
  name: 'MkReorderableList',
  props: {
    items: { type: Array as PropType<ReorderItemSpec[]>, required: true },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Reorderable list' },
  },
  emits: ['reorder'],
  setup(props, { emit }) {
    const i18n = useMonokI18n();
    const { snapshot, send } = useMachine(createReorderMachine, () => ({
      items: props.items,
      disabled: props.disabled,
      messages: i18n.messages,
      onReorder: (orderedIds: string[], details: ReorderMoveDetails) =>
        emit('reorder', orderedIds, details),
    }));

    return () =>
      h('div', { 'data-scope': 'reorder-list', 'data-part': 'root' }, [
        h(
          'ul',
          { 'aria-label': props.ariaLabel, style: { listStyle: 'none', margin: 0, padding: 0 } },
          snapshot.value.items.map((item) =>
            h(
              'li',
              {
                key: item.id,
                'data-part': 'item',
                'data-active': item.isActive ? 'true' : undefined,
                style: { display: 'flex', alignItems: 'center', gap: '8px' },
              },
              [
                h(
                  'button',
                  {
                    type: 'button',
                    'data-part': 'handle',
                    disabled: item.disabled,
                    'aria-pressed': item.isActive,
                    style: { flex: 1, textAlign: 'start' },
                    onClick: () =>
                      send(item.isActive ? { type: 'DROP' } : { type: 'PICK_UP', id: item.id }),
                    onKeydown: (e: KeyboardEvent) => {
                      if (isImeComposing(e)) return;
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        send(item.isActive ? { type: 'DROP' } : { type: 'PICK_UP', id: item.id });
                      } else if (item.isActive && e.key === 'ArrowUp') {
                        e.preventDefault();
                        send({ type: 'MOVE_PREV' });
                      } else if (item.isActive && e.key === 'ArrowDown') {
                        e.preventDefault();
                        send({ type: 'MOVE_NEXT' });
                      } else if (item.isActive && e.key === 'Escape') {
                        e.preventDefault();
                        send({ type: 'CANCEL' });
                      }
                    },
                  },
                  item.label
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    'data-part': 'move-up',
                    disabled: !item.canMoveUp,
                    'aria-label': `${i18n.t('moveUp')}: ${item.label}`,
                    onClick: () => send({ type: 'MOVE_ITEM', id: item.id, delta: -1 }),
                  },
                  '↑'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    'data-part': 'move-down',
                    disabled: !item.canMoveDown,
                    'aria-label': `${i18n.t('moveDown')}: ${item.label}`,
                    onClick: () => send({ type: 'MOVE_ITEM', id: item.id, delta: 1 }),
                  },
                  '↓'
                ),
              ]
            )
          )
        ),
        h(
          'div',
          { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', 'data-part': 'announcer' },
          snapshot.value.announcement
        ),
      ]);
  },
});
