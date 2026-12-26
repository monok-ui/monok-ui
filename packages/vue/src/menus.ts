import { defineComponent, h, type PropType } from 'vue';
import { createCalendarMachine, type CalendarSelectionMode } from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export { MkCombobox, type VueComboboxItem } from './select.js';
export * from './overlays.js';
export { MkDropdownMenu, MkPopover, MkTooltip, type VueMenuEntry, type VueMenuItem } from './popups.js';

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
