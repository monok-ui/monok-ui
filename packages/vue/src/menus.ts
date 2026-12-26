import { defineComponent, h, useId, type PropType } from 'vue';
import { createCalendarMachine, createDialogMachine, type CalendarSelectionMode } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export { MkCombobox, type VueComboboxItem } from './select.js';
export { MkDropdownMenu, MkPopover, MkTooltip, type VueMenuEntry, type VueMenuItem } from './popups.js';

export const MkAlertDialog = defineComponent({
  name: 'MkAlertDialog',
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    confirmLabel: { type: String, default: '确认' },
    cancelLabel: { type: String, default: '取消' },
  },
  emits: ['update:open', 'confirm'],
  setup(props, { emit }) {
    const titleId = useId();
    const { snapshot, send } = useMachine(createDialogMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      closeOnBackdrop: false,
      closeOnEscape: false,
      onOpenChange: (o: boolean) => emit('update:open', o),
    }));

    return () => {
      const snap = snapshot.value;
      if (!snap.present) return null;
      return h('div', { 'data-scope': 'dialog', 'data-part': 'backdrop', 'data-state': snap.state }, [
        h('div', { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': titleId, 'data-scope': 'dialog', 'data-part': 'content' }, [
          h('h2', { id: titleId, 'data-scope': 'dialog', 'data-part': 'title' }, props.title),
          props.description ? h('p', { 'data-scope': 'dialog', 'data-part': 'description' }, props.description) : null,
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' } }, [
            h('button', { type: 'button', 'data-scope': 'button', 'data-part': 'root', 'data-variant': 'surface', 'data-size': 'sm', onClick: () => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' }) }, props.cancelLabel),
            h('button', { type: 'button', 'data-scope': 'button', 'data-part': 'root', 'data-variant': 'primary', 'data-size': 'sm', onClick: () => { emit('confirm'); send({ type: 'REQUEST_CLOSE', reason: 'programmatic' }); } }, props.confirmLabel),
          ]),
        ]),
      ]);
    };
  },
});

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export const MkCalendar = defineComponent({
  name: 'MkCalendar',
  props: {
    mode: { type: String as PropType<CalendarSelectionMode>, default: 'single' },
    modelValue: { type: String as PropType<string | null>, default: undefined },
    defaultMonth: { type: String, default: '2026-12' },
  },
  emits: ['update:modelValue', 'rangeChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createCalendarMachine, () => ({
      mode: props.mode,
      value: props.modelValue,
      defaultMonth: props.defaultMonth,
      onValueChange: (iso: string) => emit('update:modelValue', iso),
      onRangeChange: (s: string | null, e: string | null) => emit('rangeChange', s, e),
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { 'data-scope': 'calendar', 'data-part': 'root' }, [
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' } }, [
          h('button', { type: 'button', 'aria-label': 'Previous month', 'data-scope': 'pagination', 'data-part': 'btn', onClick: () => send({ type: 'PREV_MONTH' }) }, '‹'),
          h('strong', { style: { fontSize: '13.5px' } }, snap.monthLabel),
          h('button', { type: 'button', 'aria-label': 'Next month', 'data-scope': 'pagination', 'data-part': 'btn', onClick: () => send({ type: 'NEXT_MONTH' }) }, '›'),
        ]),
        h('div', { 'data-scope': 'calendar', 'data-part': 'grid', role: 'grid' }, [
          ...WEEKDAYS.map((w) => h('div', { key: w, style: { textAlign: 'center', fontSize: '11px', opacity: 0.55 } }, w)),
          ...snap.days.map((cell) =>
            h('button', { key: cell.iso, type: 'button', disabled: cell.disabled, 'aria-label': cell.iso, 'aria-pressed': cell.selected ? 'true' : 'false', 'data-scope': 'calendar', 'data-part': 'day', 'data-selected': cell.selected ? 'true' : undefined, 'data-in-range': cell.inRange ? 'true' : undefined, onClick: () => send({ type: 'SELECT_DATE', iso: cell.iso }) }, String(cell.day))
          ),
        ]),
      ]);
    };
  },
});
