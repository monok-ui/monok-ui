import { defineComponent, h, type PropType } from 'vue';
import {
  createTransferMachine,
  resolveDateRangePreset,
  type DateRangePresetKey,
  type TransferItem,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkTransfer = defineComponent({
  name: 'MkTransfer',
  props: {
    items: { type: Array as PropType<TransferItem[]>, required: true },
    defaultTargetIds: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: ['targetChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createTransferMachine, () => ({
      items: props.items,
      defaultTargetIds: props.defaultTargetIds,
      onTargetChange: (ids: string[]) => emit('targetChange', ids),
    }));
    return () =>
      h('div', { 'data-scope': 'transfer', 'data-part': 'root', style: { display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px' } }, [
        h('div', { role: 'list' }, snapshot.value.sourceItems.map((i) => h('button', { key: i.id, type: 'button', disabled: i.disabled, onClick: () => send({ type: 'MOVE_TO_TARGET', ids: [i.id] }) }, `${i.label} →`))),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
          h('button', { type: 'button', onClick: () => send({ type: 'MOVE_ALL_TO_TARGET' }) }, '»'),
          h('button', { type: 'button', onClick: () => send({ type: 'MOVE_ALL_TO_SOURCE' }) }, '«'),
        ]),
        h('div', { role: 'list' }, snapshot.value.targetItems.map((i) => h('button', { key: i.id, type: 'button', disabled: i.disabled, onClick: () => send({ type: 'MOVE_TO_SOURCE', ids: [i.id] }) }, `← ${i.label}`))),
      ]);
  },
});

export const MkDateRangePresets = defineComponent({
  name: 'MkDateRangePresets',
  props: {
    anchorIso: { type: String, required: true },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const presets: Array<{ key: DateRangePresetKey; label: string }> = [
      { key: 'today', label: '今天' },
      { key: 'last7d', label: '近 7 天' },
      { key: 'last30d', label: '近 30 天' },
      { key: 'thisMonth', label: '本月' },
    ];
    return () =>
      h('div', { role: 'group', 'data-scope': 'date-range-presets' },
        presets.map((p) => h('button', { key: p.key, type: 'button', onClick: () => emit('select', resolveDateRangePreset(p.key, props.anchorIso), p.key) }, p.label))
      );
  },
});
