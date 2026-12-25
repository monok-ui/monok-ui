import { computed, defineComponent, h, inject, provide, type InjectionKey, type PropType } from 'vue';
import {
  computeMeterState,
  createReorderMachine,
  createToolbarMachine,
  createTranslator,
  type MonokMessages,
  type MonokTranslator,
  type ReorderItemSpec,
  type ReorderMoveDetails,
  type ToolbarOrientation,
  type ToolbarToggleMode,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

const DEFAULT_TRANSLATOR = createTranslator('en-US');

export const MONOK_I18N_KEY: InjectionKey<MonokTranslator> = Symbol('monok-i18n');

/**
 * Provides lightweight Monok UI locale messages & RTL direction to Vue descendants.
 */
export function provideMonokI18n(
  locale = 'en-US',
  overrides?: Partial<MonokMessages>
): MonokTranslator {
  const translator = createTranslator(locale, overrides);
  provide(MONOK_I18N_KEY, translator);
  return translator;
}

export function useMonokI18n(): MonokTranslator {
  return inject(MONOK_I18N_KEY, DEFAULT_TRANSLATOR);
}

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

export interface VueToolbarItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export const MkToolbar = defineComponent({
  name: 'MkToolbar',
  props: {
    items: { type: Array as PropType<VueToolbarItem[]>, required: true },
    orientation: { type: String as PropType<ToolbarOrientation>, default: 'horizontal' },
    direction: { type: String as PropType<'ltr' | 'rtl'>, default: undefined },
    loop: { type: Boolean, default: true },
    toggleMode: { type: String as PropType<ToolbarToggleMode>, default: 'none' },
    defaultPressedIds: { type: Array as PropType<string[]>, default: undefined },
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['action', 'pressedChange'],
  setup(props, { emit }) {
    const i18n = useMonokI18n();
    const { snapshot, send } = useMachine(createToolbarMachine, () => ({
      items: props.items,
      orientation: props.orientation,
      direction: props.direction ?? i18n.direction,
      loop: props.loop,
      toggleMode: props.toggleMode,
      defaultPressedIds: props.defaultPressedIds,
      onPressedChange: (ids: string[]) => emit('pressedChange', ids),
    }));

    return () => {
      const labelMap = new Map(props.items.map((item) => [item.id, item.label]));
      return h(
        'div',
        {
          role: 'toolbar',
          'data-scope': 'toolbar',
          'data-part': 'root',
          'data-orientation': snapshot.value.orientation,
          dir: snapshot.value.direction,
          'aria-orientation': snapshot.value.orientation,
          'aria-label': props.ariaLabel ?? i18n.t('toolbarLabel'),
          style: {
            display: 'inline-flex',
            flexDirection: snapshot.value.orientation === 'vertical' ? 'column' : 'row',
            gap: '6px',
          },
        },
        snapshot.value.items.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              'data-part': 'item',
              disabled: item.disabled,
              tabindex: item.tabIndex,
              'aria-pressed': props.toggleMode !== 'none' ? item.pressed : undefined,
              onFocus: () => send({ type: 'FOCUS', id: item.id }),
              onClick: () => {
                if (props.toggleMode !== 'none') send({ type: 'TOGGLE', id: item.id });
                emit('action', item.id);
              },
              onKeydown: (e: KeyboardEvent) => {
                if (isImeComposing(e)) return;
                if (
                  e.key === 'ArrowRight' ||
                  e.key === 'ArrowLeft' ||
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'Home' ||
                  e.key === 'End'
                ) {
                  e.preventDefault();
                  send({ type: 'KEY', key: e.key });
                }
              },
            },
            labelMap.get(item.id) ?? item.id
          )
        )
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
