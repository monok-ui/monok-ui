import { defineComponent, h, useId, type PropType } from 'vue';
import {
  createCollapsibleMachine,
  createHoldToConfirmMachine,
  createNumberInputMachine,
  createPaginationMachine,
  createProgressMachine,
  createRatingMachine,
  createSelectMachine,
  type SelectOptionSpec,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export const MkSelect = defineComponent({
  name: 'MkSelect',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    items: { type: Array as PropType<SelectOptionSpec[]>, required: true },
    placeholder: { type: String, default: '请选择…' },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const listId = useId();
    const { snapshot, send } = useMachine(createSelectMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      items: props.items,
      disabled: props.disabled,
      onValueChange: (val: string) => {
        emit('update:modelValue', val);
        emit('change', val);
      },
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { 'data-scope': 'select', 'data-part': 'root' }, [
        h(
          'button',
          {
            type: 'button',
            role: 'combobox',
            'aria-expanded': snap.open ? 'true' : 'false',
            'aria-controls': listId,
            disabled: snap.disabled,
            'data-scope': 'select',
            'data-part': 'trigger',
            onClick: () => send({ type: 'TOGGLE' }),
          },
          [h('span', snap.selectedOption?.label ?? props.placeholder), h('span', { 'aria-hidden': 'true' }, '⌄')]
        ),
        snap.present
          ? h(
              'div',
              { id: listId, role: 'listbox', 'data-scope': 'select', 'data-part': 'listbox' },
              props.items.map((item) =>
                h(
                  'button',
                  {
                    key: item.value,
                    type: 'button',
                    role: 'option',
                    'aria-selected': snap.value === item.value ? 'true' : 'false',
                    disabled: item.disabled,
                    'data-scope': 'select',
                    'data-part': 'option',
                    onClick: () => send({ type: 'SELECT', value: item.value }),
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

export const MkNumberInput = defineComponent({
  name: 'MkNumberInput',
  props: {
    modelValue: { type: Number, default: undefined },
    defaultValue: { type: Number, default: 0 },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 },
    precision: { type: Number, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createNumberInputMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      step: props.step,
      precision: props.precision,
      disabled: props.disabled,
      onValueChange: (val: number) => {
        emit('update:modelValue', val);
        emit('change', val);
      },
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { role: 'group', 'data-scope': 'stepper', 'data-part': 'root' }, [
        h('button', { type: 'button', 'aria-label': 'Decrease', disabled: !snap.canDecrement, 'data-scope': 'stepper', 'data-part': 'btn', onClick: () => send({ type: 'DECREMENT' }) }, '−'),
        h('span', { role: 'spinbutton', 'aria-valuenow': snap.value, 'data-scope': 'stepper', 'data-part': 'value' }, snap.formattedValue),
        h('button', { type: 'button', 'aria-label': 'Increase', disabled: !snap.canIncrement, 'data-scope': 'stepper', 'data-part': 'btn', onClick: () => send({ type: 'INCREMENT' }) }, '+'),
      ]);
    };
  },
});

export const MkHoldToConfirm = defineComponent({
  name: 'MkHoldToConfirm',
  props: {
    holdDurationMs: { type: Number, default: 1200 },
    resetAfterMs: { type: Number, default: 1400 },
    disabled: { type: Boolean, default: false },
    holdingLabel: { type: String, default: '继续按住…' },
    confirmedLabel: { type: String, default: '已确认 ✓' },
  },
  emits: ['confirm', 'cancel'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createHoldToConfirmMachine, () => ({
      holdDurationMs: props.holdDurationMs,
      resetAfterMs: props.resetAfterMs,
      disabled: props.disabled,
      onConfirm: () => emit('confirm'),
      onCancel: () => emit('cancel'),
    }));

    return () => {
      const snap = snapshot.value;
      return h(
        'button',
        {
          type: 'button',
          disabled: snap.disabled,
          'data-scope': 'hold-confirm',
          'data-part': 'root',
          'data-state': snap.status,
          onPointerdown: () => send({ type: 'HOLD_START' }),
          onPointerup: () => send({ type: 'HOLD_END' }),
          onPointerleave: () => send({ type: 'HOLD_END' }),
        },
        snap.status === 'confirmed'
          ? props.confirmedLabel
          : snap.status === 'holding'
            ? props.holdingLabel
            : slots.default?.() ?? '按住确认'
      );
    };
  },
});

export const MkProgress = defineComponent({
  name: 'MkProgress',
  props: {
    value: { type: Number as PropType<number | null>, default: null },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
  },
  setup(props) {
    const { snapshot } = useMachine(createProgressMachine, () => ({
      value: props.value,
      min: props.min,
      max: props.max,
    }));

    return () => {
      const snap = snapshot.value;
      return h(
        'div',
        {
          role: 'progressbar',
          'aria-valuemin': snap.min,
          'aria-valuemax': snap.max,
          'aria-valuenow': snap.indeterminate ? undefined : snap.value ?? undefined,
          'data-scope': 'progress',
          'data-part': 'root',
        },
        [h('div', { 'data-scope': 'progress', 'data-part': 'indicator', style: { width: snap.indeterminate ? '40%' : `${snap.percent ?? 0}%` } })]
      );
    };
  },
});

export const MkRating = defineComponent({
  name: 'MkRating',
  props: {
    modelValue: { type: Number, default: undefined },
    defaultValue: { type: Number, default: 0 },
    max: { type: Number, default: 5 },
    disabled: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createRatingMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      max: props.max,
      disabled: props.disabled,
      onValueChange: (val: number) => emit('update:modelValue', val),
    }));

    return () => {
      const snap = snapshot.value;
      return h(
        'div',
        { role: 'radiogroup', 'data-scope': 'rating', 'data-part': 'root' },
        Array.from({ length: snap.max }, (_, idx) => {
          const star = idx + 1;
          return h(
            'button',
            {
              key: star,
              type: 'button',
              role: 'radio',
              'aria-checked': Math.round(snap.value) === star ? 'true' : 'false',
              'data-scope': 'rating',
              'data-part': 'star',
              'data-filled': snap.displayValue >= star ? 'true' : 'false',
              onClick: () => send({ type: 'SET', value: star }),
            },
            '★'
          );
        })
      );
    };
  },
});

export const MkPagination = defineComponent({
  name: 'MkPagination',
  props: {
    page: { type: Number, default: undefined },
    defaultPage: { type: Number, default: 1 },
    totalItems: { type: Number, required: true },
    pageSize: { type: Number, default: 10 },
  },
  emits: ['update:page'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createPaginationMachine, () => ({
      page: props.page,
      defaultPage: props.defaultPage,
      totalItems: props.totalItems,
      pageSize: props.pageSize,
      onPageChange: (p: number) => emit('update:page', p),
    }));

    return () => {
      const snap = snapshot.value;
      return h('nav', { 'data-scope': 'pagination', 'data-part': 'root' }, [
        h('button', { type: 'button', disabled: !snap.canPrev, 'data-scope': 'pagination', 'data-part': 'btn', onClick: () => send({ type: 'PREV' }) }, '‹'),
        ...snap.tokens.map((tok, idx) =>
          tok === 'ellipsis'
            ? h('span', { key: `e-${idx}` }, '…')
            : h('button', { key: tok, type: 'button', 'aria-current': snap.page === tok ? 'page' : undefined, 'data-scope': 'pagination', 'data-part': 'btn', onClick: () => send({ type: 'SET_PAGE', page: tok }) }, String(tok))
        ),
        h('button', { type: 'button', disabled: !snap.canNext, 'data-scope': 'pagination', 'data-part': 'btn', onClick: () => send({ type: 'NEXT' }) }, '›'),
      ]);
    };
  },
});

export const MkCollapsible = defineComponent({
  name: 'MkCollapsible',
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    title: { type: String, required: true },
  },
  emits: ['update:open'],
  setup(props, { slots, emit }) {
    const { snapshot, send } = useMachine(createCollapsibleMachine, () => ({
      open: props.open,
      defaultOpen: props.defaultOpen,
      onOpenChange: (o: boolean) => emit('update:open', o),
    }));

    return () => {
      const snap = snapshot.value;
      return h('div', { 'data-scope': 'collapsible', 'data-part': 'root' }, [
        h('button', { type: 'button', 'aria-expanded': snap.open ? 'true' : 'false', onClick: () => send({ type: 'TOGGLE' }) }, props.title),
        snap.present ? h('div', { 'data-scope': 'collapsible', 'data-part': 'content' }, slots.default?.()) : null,
      ]);
    };
  },
});
