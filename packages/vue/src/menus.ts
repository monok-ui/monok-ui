import { defineComponent, h, useId, type PropType } from 'vue';
import {
  createCalendarMachine,
  createComboboxMachine,
  createDialogMachine,
  createMenuMachine,
  type CalendarSelectionMode,
  type ComboboxOption,
  type MenuItemSpec,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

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

export const MkDropdownMenu = defineComponent({
  name: 'MkDropdownMenu',
  props: {
    items: { type: Array as PropType<MenuItemSpec[]>, required: true },
    label: { type: String, default: 'Actions' },
  },
  emits: ['select'],
  setup(props, { slots, emit }) {
    const menuId = useId();
    const { snapshot, send } = useMachine(createMenuMachine, () => ({
      items: props.items,
      onSelect: (item: MenuItemSpec) => emit('select', item),
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { 'data-scope': 'menu', 'data-part': 'root', style: { position: 'relative', display: 'inline-flex' } }, [
        h('button', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': snap.open ? 'true' : 'false', 'aria-controls': menuId, onClick: () => send({ type: 'TOGGLE' }) }, slots.trigger?.() ?? props.label),
        snap.present
          ? h(
              'div',
              { id: menuId, role: 'menu', 'data-scope': 'menu', 'data-part': 'content' },
              props.items.map((item) =>
                h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    role: 'menuitem',
                    disabled: item.disabled,
                    'data-scope': 'menu',
                    'data-part': 'item',
                    'data-highlighted': snap.highlightedId === item.id ? 'true' : undefined,
                    'data-destructive': item.destructive ? 'true' : undefined,
                    onClick: () => send({ type: 'SELECT', id: item.id }),
                  },
                  item.label
                )
              )
            )
          : null,
      ]);
    };
  },
});

export const MkCombobox = defineComponent({
  name: 'MkCombobox',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    items: { type: Array as PropType<ComboboxOption[]>, required: true },
    placeholder: { type: String, default: '搜索并选择…' },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const listId = useId();
    const { snapshot, send } = useMachine(createComboboxMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items,
      onValueChange: (val: string) => emit('update:modelValue', val),
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { 'data-scope': 'combobox', 'data-part': 'root' }, [
        h('div', { 'data-scope': 'input', 'data-part': 'field' }, [
          h('input', {
            type: 'text',
            role: 'combobox',
            'aria-expanded': snap.open ? 'true' : 'false',
            'aria-controls': listId,
            value: snap.inputValue,
            placeholder: props.placeholder,
            'data-scope': 'input',
            'data-part': 'control',
            onFocus: () => send({ type: 'OPEN' }),
            onInput: (e: Event) => {
              const target = e.target as HTMLInputElement | null;
              if (target) send({ type: 'INPUT', value: target.value });
            },
            onKeydown: (e: KeyboardEvent) => {
              if (isImeComposing(e)) return;
              if (e.key === 'ArrowDown') { e.preventDefault(); send({ type: 'NAVIGATE', direction: 'next' }); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); send({ type: 'NAVIGATE', direction: 'prev' }); }
              else if (e.key === 'Enter' && snap.open) { e.preventDefault(); send({ type: 'SELECT' }); }
              else if (e.key === 'Escape' && snap.open) { e.preventDefault(); send({ type: 'CLOSE' }); }
            },
          }),
        ]),
        snap.open
          ? h(
              'div',
              { id: listId, role: 'listbox', 'data-scope': 'combobox', 'data-part': 'listbox' },
              snap.filteredItems.map((item) =>
                h('button', { key: item.value, type: 'button', role: 'option', 'aria-selected': snap.value === item.value ? 'true' : 'false', 'data-scope': 'menu', 'data-part': 'item', onClick: () => send({ type: 'SELECT', value: item.value }) }, item.label)
              )
            )
          : null,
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
