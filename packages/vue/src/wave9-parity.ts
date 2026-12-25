import { computed, defineComponent, h, ref, type PropType } from 'vue';
import {
  applyMentionReplacement,
  computeVirtualWindow,
  createCascaderMachine,
  createHoverCardMachine,
  createTourMachine,
  createTreeViewMachine,
  detectActiveMention,
  type CascaderOption,
  type TourStepSpec,
  type TreeNodeSpec,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export const MkTreeView = defineComponent({
  name: 'MkTreeView',
  props: {
    nodes: { type: Array as PropType<TreeNodeSpec[]>, required: true },
    defaultExpandedIds: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: ['select'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createTreeViewMachine, () => ({
      nodes: props.nodes,
      defaultExpandedIds: props.defaultExpandedIds,
      onSelect: (id: string) => emit('select', id),
    }));
    return () =>
      h('ul', { role: 'tree', 'data-scope': 'tree-view', 'data-part': 'root', style: { listStyle: 'none', margin: 0, padding: 0 } },
        snapshot.value.visibleNodes.map((n) =>
          h('li', { key: n.id, role: 'treeitem', 'aria-level': n.depth + 1, 'aria-expanded': n.hasChildren ? String(n.expanded) : undefined, style: { paddingInlineStart: `${n.depth * 16 + 4}px` } }, [
            h('button', { type: 'button', disabled: n.disabled, onClick: () => { if (n.hasChildren) send({ type: 'TOGGLE', id: n.id }); send({ type: 'SELECT', id: n.id }); } }, `${n.hasChildren ? (n.expanded ? '▾ ' : '▸ ') : ''}${n.label}`),
          ])
        )
      );
  },
});

export const MkCascader = defineComponent({
  name: 'MkCascader',
  props: {
    options: { type: Array as PropType<CascaderOption[]>, required: true },
    defaultPath: { type: Array as PropType<string[]>, default: () => [] },
  },
  emits: ['pathChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createCascaderMachine, () => ({
      options: props.options,
      defaultPath: props.defaultPath,
      onPathChange: (path: string[], labels: string[]) => emit('pathChange', path, labels),
    }));
    return () =>
      h('div', { 'data-scope': 'cascader', 'data-part': 'root' }, [
        h('div', snapshot.value.labels.join(' / ') || '请选择…'),
        h('div', { style: { display: 'flex', gap: '8px' } },
          snapshot.value.columns.map((col, level) =>
            h('div', { key: level, role: 'listbox' },
              col.map((opt) => h('button', { key: opt.value, type: 'button', role: 'option', disabled: opt.disabled, onClick: () => send({ type: 'SELECT_AT', level, value: opt.value }) }, opt.label))
            )
          )
        ),
      ]);
  },
});

export const MkTour = defineComponent({
  name: 'MkTour',
  props: {
    steps: { type: Array as PropType<TourStepSpec[]>, required: true },
    defaultOpen: { type: Boolean, default: false },
  },
  emits: ['finish', 'skip'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createTourMachine, () => ({
      steps: props.steps,
      defaultOpen: props.defaultOpen,
      onFinish: () => emit('finish'),
      onSkip: () => emit('skip'),
    }));
    return () => {
      const snap = snapshot.value;
      if (!snap.open || !snap.currentStep) return null;
      return h('aside', { role: 'dialog', 'data-scope': 'tour', 'data-part': 'root' }, [
        h('strong', snap.currentStep.title),
        h('p', snap.currentStep.description),
        h('button', { type: 'button', onClick: () => send({ type: 'SKIP' }) }, '跳过'),
        h('button', { type: 'button', onClick: () => send({ type: 'NEXT' }) }, snap.isLast ? '完成' : '下一步'),
      ]);
    };
  },
});

export const MkHoverCard = defineComponent({
  name: 'MkHoverCard',
  props: {
    openDelayMs: { type: Number, default: 250 },
    closeDelayMs: { type: Number, default: 120 },
  },
  setup(props, { slots }) {
    const { snapshot, send } = useMachine(createHoverCardMachine, () => ({
      openDelayMs: props.openDelayMs,
      closeDelayMs: props.closeDelayMs,
    }));
    return () =>
      h('span', {
        'data-scope': 'hover-card',
        'data-part': 'root',
        onPointerenter: () => send({ type: 'POINTER_ENTER' }),
        onPointerleave: () => send({ type: 'POINTER_LEAVE' }),
        onFocus: () => send({ type: 'FOCUS' }),
        onBlur: () => send({ type: 'BLUR' }),
        onKeydown: (e: KeyboardEvent) => { if (e.key === 'Escape') send({ type: 'ESCAPE' }); },
      }, [
        slots.trigger?.(),
        snapshot.value.open ? h('div', { role: 'dialog', 'data-scope': 'hover-card', 'data-part': 'content' }, slots.default?.()) : null,
      ]);
  },
});

export const MkSearchBar = defineComponent({
  name: 'MkSearchBar',
  props: {
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: '搜索…' },
  },
  emits: ['update:modelValue', 'submit'],
  setup(props, { emit }) {
    return () =>
      h('div', { 'data-scope': 'input', 'data-part': 'field' }, [
        h('input', {
          type: 'search',
          value: props.modelValue,
          placeholder: props.placeholder,
          'data-scope': 'input',
          'data-part': 'control',
          onInput: (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement | null)?.value ?? ''),
          onKeydown: (e: KeyboardEvent) => {
            if (isImeComposing(e)) return;
            if (e.key === 'Enter') emit('submit', props.modelValue);
            else if (e.key === 'Escape' && props.modelValue) emit('update:modelValue', '');
          },
        }),
      ]);
  },
});

export const MkToggleGroup = defineComponent({
  name: 'MkToggleGroup',
  props: {
    items: { type: Array as PropType<Array<{ value: string; label: string; disabled?: boolean }>>, required: true },
    modelValue: { type: Array as PropType<string[]>, default: () => [] },
    multiple: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('div', { role: 'group', 'data-scope': 'segmented', 'data-part': 'root' },
        props.items.map((item) => {
          const pressed = props.modelValue.includes(item.value);
          return h('button', {
            key: item.value,
            type: 'button',
            'aria-pressed': String(pressed),
            disabled: item.disabled,
            'data-scope': 'segmented',
            'data-part': 'item',
            'data-state': pressed ? 'checked' : 'unchecked',
            onClick: () => {
              const next = props.multiple
                ? pressed ? props.modelValue.filter((v) => v !== item.value) : [...props.modelValue, item.value]
                : pressed ? [] : [item.value];
              emit('update:modelValue', next);
            },
          }, item.label);
        })
      );
  },
});

export const MkDataTable = defineComponent({
  name: 'MkDataTable',
  props: {
    rows: { type: Array as PropType<Array<Record<string, unknown>>>, required: true },
    columns: { type: Array as PropType<Array<{ key: string; header: string; sortable?: boolean }>>, required: true },
  },
  setup(props) {
    const sortKey = ref<string | null>(null);
    const sortDir = ref<'asc' | 'desc'>('asc');
    const sorted = computed(() => {
      if (!sortKey.value) return props.rows;
      const key = sortKey.value;
      return [...props.rows].sort((a, b) => {
        const cmp = String(a[key] ?? '').localeCompare(String(b[key] ?? ''), undefined, { numeric: true });
        return sortDir.value === 'asc' ? cmp : -cmp;
      });
    });
    return () =>
      h('table', { 'data-scope': 'data-table', 'data-part': 'root' }, [
        h('thead', [h('tr', props.columns.map((c) => h('th', { key: c.key, 'data-scope': 'data-table', 'data-part': 'th' },
          c.sortable
            ? h('button', { type: 'button', onClick: () => { if (sortKey.value === c.key) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'; else { sortKey.value = c.key; sortDir.value = 'asc'; } } }, c.header)
            : c.header
        )))]),
        h('tbody', sorted.value.map((r, i) => h('tr', { key: i }, props.columns.map((c) => h('td', { key: c.key, 'data-scope': 'data-table', 'data-part': 'td' }, String(r[c.key] ?? '')))))),
      ]);
  },
});

export const MkFloatingDock = defineComponent({
  name: 'MkFloatingDock',
  props: {
    items: { type: Array as PropType<Array<{ id: string; label: string }>>, required: true },
    activeId: { type: String, required: true },
  },
  emits: ['select'],
  setup(props, { emit }) {
    return () =>
      h('nav', { 'data-scope': 'floating-dock', 'data-part': 'root' },
        props.items.map((item) => h('button', { key: item.id, type: 'button', 'aria-current': item.id === props.activeId ? 'page' : undefined, 'data-scope': 'floating-dock', 'data-part': 'item', onClick: () => emit('select', item.id) }, item.label))
      );
  },
});

export const MkTicketCard = defineComponent({
  name: 'MkTicketCard',
  setup(_props, { slots }) {
    return () =>
      h('article', { 'data-scope': 'ticket-card', 'data-part': 'root' }, [
        slots.header?.(),
        slots.default?.(),
        slots.footer ? h('div', { 'data-scope': 'ticket-card', 'data-part': 'perforation', 'aria-hidden': 'true' }) : null,
        slots.footer?.(),
      ]);
  },
});

export const MkActionSheet = defineComponent({
  name: 'MkActionSheet',
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: undefined },
    items: { type: Array as PropType<Array<{ id: string; label: string; destructive?: boolean; disabled?: boolean }>>, required: true },
    cancelLabel: { type: String, default: '取消' },
  },
  emits: ['select', 'update:open'],
  setup(props, { emit }) {
    return () =>
      props.open
        ? h('div', { 'data-scope': 'dialog', 'data-part': 'backdrop', 'data-presentation': 'sheet' }, [
            h('div', { role: 'dialog', 'aria-modal': 'true', 'data-scope': 'dialog', 'data-part': 'content', 'data-presentation': 'sheet' }, [
              props.title ? h('strong', props.title) : null,
              ...props.items.map((item) =>
                h('button', { key: item.id, type: 'button', disabled: item.disabled, 'data-scope': 'action-sheet', 'data-part': 'item', 'data-destructive': item.destructive ? 'true' : undefined, onClick: () => { emit('select', item.id); emit('update:open', false); } }, item.label)
              ),
              h('button', { type: 'button', 'data-scope': 'action-sheet', 'data-part': 'item', onClick: () => emit('update:open', false) }, props.cancelLabel),
            ]),
          ])
        : null;
  },
});

export const MkVirtualList = defineComponent({
  name: 'MkVirtualList',
  props: {
    items: { type: Array as PropType<unknown[]>, required: true },
    itemHeight: { type: Number, required: true },
    height: { type: Number, required: true },
    overscan: { type: Number, default: 3 },
  },
  setup(props, { slots }) {
    const scrollTop = ref(0);
    return () => {
      const win = computeVirtualWindow({
        totalCount: props.items.length,
        itemHeight: props.itemHeight,
        viewportHeight: props.height,
        scrollTop: scrollTop.value,
        overscan: props.overscan,
      });
      const slice = props.items.slice(win.startIndex, win.endIndex);
      return h('div', {
        'data-scope': 'virtual-list',
        'data-part': 'viewport',
        style: { height: `${props.height}px`, overflowY: 'auto', position: 'relative' },
        onScroll: (e: Event) => { scrollTop.value = (e.target as HTMLElement).scrollTop; },
      }, [
        h('div', { style: { height: `${win.totalHeight}px`, position: 'relative' } }, [
          h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, transform: `translateY(${win.offsetTop}px)` } },
            slice.map((item, offset) => h('div', { key: win.startIndex + offset, style: { height: `${props.itemHeight}px` } }, slots.default?.({ item, index: win.startIndex + offset })))
          ),
        ]),
      ]);
    };
  },
});

export const MkMentionInput = defineComponent({
  name: 'MkMentionInput',
  props: {
    modelValue: { type: String, default: '' },
    options: { type: Array as PropType<Array<{ id: string; label: string }>>, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const cursor = ref(props.modelValue.length);
    return () => {
      const active = detectActiveMention(props.modelValue, cursor.value);
      const filtered = active ? props.options.filter((o) => o.label.toLowerCase().includes(active.query.toLowerCase())) : [];
      return h('div', { 'data-scope': 'mentions', 'data-part': 'root' }, [
        h('input', {
          type: 'text',
          value: props.modelValue,
          'data-scope': 'input',
          'data-part': 'control',
          onInput: (e: Event) => {
            const el = e.target as HTMLInputElement;
            cursor.value = el.selectionStart ?? el.value.length;
            emit('update:modelValue', el.value);
          },
        }),
        active && filtered.length > 0
          ? h('div', { role: 'listbox', 'data-scope': 'menu', 'data-part': 'content' },
              filtered.map((opt) => h('button', { key: opt.id, type: 'button', role: 'option', onClick: () => { const res = applyMentionReplacement(props.modelValue, active, opt.label); cursor.value = res.nextCursor; emit('update:modelValue', res.nextText); } }, `${active.trigger}${opt.label}`))
            )
          : null,
      ]);
    };
  },
});
