import { computed, defineComponent, h, mergeProps, onBeforeUnmount, onMounted, useId, watch, type PropType, type SlotsType, type StyleValue } from 'vue';
import { createComboboxMachine, createSelectMachine, type ComboboxOption, type SelectOptionSpec } from '@monok-ui/core';
import { createComboboxControl, createSelectControl, onFormReset, type FieldView } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useMessages } from './theme.js';
import { createElementSlot, elementRef, FLOATING_STYLE, useFloating, useOverlayLayer } from '@monok-ui/adapters/vue';
import { alignProp, Portal, sideProp } from './overlay.js';
import {
  chevronIcon,
  closeIcon,
  fieldLabel,
  fieldMessages,
  isShown,
  optionRow,
  slotOr,
  type SlotContent,
} from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

export interface VueSelectItem extends SelectOptionSpec {
  /** Second line under the label. */
  description?: string;
}

export interface VueComboboxItem extends ComboboxOption {
  /** Second line under the label. */
  description?: string;
}

const sharedProps = {
  /** Id of the field. Generated when left out. */
  id: { type: String, default: undefined },
  /** Chosen value. Use with `v-model`. An empty string means no choice. */
  modelValue: { type: String, default: undefined },
  /** Initial value without `v-model`. */
  defaultValue: { type: String, default: undefined },
  /** Open state. Use with `v-model:open`. */
  open: { type: Boolean, default: undefined },
  /** Opens the list on first render. */
  defaultOpen: { type: Boolean, default: false },
  /** Visible label. Without it, pass `aria-label`. */
  label: { type: String, default: undefined },
  /** Help text below the field. */
  description: { type: String, default: undefined },
  /** Error text below the field. Also marks the field invalid. */
  error: { type: String, default: undefined },
  /** Marks the field invalid without an error message. */
  invalid: { type: Boolean, default: false },
  /** Announces the field as required. */
  required: { type: Boolean, default: false },
  /** Text shown before a value is chosen. Defaults to the built-in prompt. */
  placeholder: { type: String, default: undefined },
  /** Blocks the field. */
  disabled: { type: Boolean, default: false },
  /** Field name for form submission. */
  name: { type: String, default: undefined },
  /** Preferred side. Flips when there is no room. */
  side: { ...sideProp, default: 'bottom' },
  /** Alignment along the field. */
  align: { ...alignProp, default: 'start' },
} as const;

interface FieldContent {
  label: SlotContent;
  description: SlotContent;
  error: SlotContent;
}

function fieldView(
  content: FieldContent,
  props: { invalid: boolean; required: boolean },
  attrs: Record<string, unknown>
): FieldView {
  return {
    hasLabel: isShown(content.label),
    hasDescription: isShown(content.description),
    hasError: isShown(content.error),
    invalid: props.invalid,
    required: props.required,
    ariaLabel: attrs['aria-label'] as string | undefined,
    ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
    ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
  };
}

/** Attributes the control already accounts for, so they must not be applied a second time. */
function withoutNaming(attrs: Record<string, unknown>) {
  const { class: className, style, ...rest } = attrs;
  for (const key of ['aria-label', 'aria-labelledby', 'aria-describedby']) delete rest[key];
  return { className, style: style as StyleValue, rest };
}

/**
 * @event update:modelValue - Another option was chosen.
 * @event update:open - The list opened or closed.
 * @event change - Fires together with `update:modelValue`, for use without `v-model`.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 * @slot icon - Icon before the label of an option, in the list and in the field.
 */
export const Select = defineComponent({
  name: 'Select',
  inheritAttrs: false,
  props: {
    ...sharedProps,
    /** Options to choose from. */
    items: { type: Array as PropType<VueSelectItem[]>, required: true },
  },
  emits: ['update:modelValue', 'update:open', 'change'],
  slots: Object as SlotsType<{
    label: void;
    description: void;
    error: void;
    icon: { item: VueSelectItem };
  }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = props.id ?? generatedId;
    const trigger = createElementSlot();
    const list = createElementSlot();
    const messages = useMessages();
    const { snapshot, send } = useMachine(createSelectMachine, () => ({
      items: props.items,
      value: props.modelValue,
      defaultValue: props.defaultValue,
      open: props.open,
      defaultOpen: props.defaultOpen,
      disabled: props.disabled,
      onValueChange: (value: string) => {
        emit('update:modelValue', value);
        emit('change', value);
      },
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));
    const control = createSelectControl({ id, send });

    useFloating({
      anchor: trigger,
      floating: list,
      placement: () => ({ side: props.side, align: props.align, sideOffset: 6 }),
      matchWidth: true,
    });
    useOverlayLayer({
      id: control.listId,
      kind: 'listbox',
      open: () => snapshot.value.open,
      content: list,
      anchor: trigger,
      onRequestClose: () => send({ type: 'CLOSE' }),
    });
    watch(
      () => [snapshot.value.open, snapshot.value.highlightedValue, list.value],
      () => control.reveal(snapshot.value, props.items, list.value),
      { flush: 'post' }
    );
    let stop = () => {};
    onMounted(() => {
      stop = onFormReset(trigger.value, () => {
        if (props.modelValue === undefined) {
          send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? null });
        }
      });
    });
    onBeforeUnmount(() => stop());

    return () => {
      const snap = snapshot.value;
      const content = {
        label: slotOr(slots.label as never, props.label),
        description: slotOr(slots.description as never, props.description),
        error: slotOr(slots.error as never, props.error),
      };
      const parts = control.connect(snap, { ...fieldView(content, props, attrs), items: props.items });
      const { className, style, rest } = withoutNaming(attrs);
      const selected = props.items.find((item) => item.value === snap.value);
      return h('div', { 'data-scope': 'select', 'data-part': 'root', class: ['mk-solid mk-solid-select', className], 'data-mode': __mkTheme.value.mode, 'data-preset': __mkTheme.value.preset, style }, [
        fieldLabel(parts, content.label),
        h('button', mergeProps(toPartProps(parts.trigger, __mkTheme.value), rest, { ref: elementRef(trigger) }), [
          h('span', { 'data-scope': 'select', 'data-part': 'value', class: 'mk-solid-select-value' }, [
            selected ? slots.icon?.({ item: selected }) : null,
            h('span', selected?.label ?? props.placeholder ?? messages().selectPlaceholder),
          ]),
          h('span', { 'data-scope': 'select', 'data-part': 'chevron', class: 'mk-solid-select-chevron' }, [chevronIcon()]),
        ]),
        props.name
          ? h('input', { type: 'hidden', name: props.name, value: snap.value ?? '', disabled: props.disabled })
          : null,
        ...fieldMessages(parts, content.error, content.description),
        snap.present
          ? h(Portal, null, () => [
              h(
                'div',
                { ...toPartProps(parts.listbox), ref: elementRef(list), style: FLOATING_STYLE },
                props.items.map((item, index) =>
                  optionRow(parts.getOption(index), item, item.value === snap.value, slots.icon)
                )
              ),
            ])
          : null,
      ]);
    };
  },
});

/**
 * @event update:modelValue - An option was chosen. Clearing the search text sends an empty string.
 * @event update:inputValue - The search text changed. Closing the list resets it to the chosen label.
 * @event update:open - The list opened or closed.
 * @event change - Fires together with `update:modelValue`, for use without `v-model`.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 * @slot empty - Shown when nothing matches, in place of the `emptyLabel` prop.
 * @slot icon - Icon before the label of an option in the list.
 */
export const Combobox = defineComponent({
  name: 'Combobox',
  inheritAttrs: false,
  props: {
    ...sharedProps,
    /** Options to search. `keywords` match without being shown. */
    items: { type: Array as PropType<VueComboboxItem[]>, required: true },
    /** Search text. Use with `v-model:input-value`. */
    inputValue: { type: String, default: undefined },
    /** Shown when nothing matches. */
    emptyLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'update:inputValue', 'update:open', 'change'],
  slots: Object as SlotsType<{
    label: void;
    description: void;
    error: void;
    empty: void;
    icon: { item: VueComboboxItem };
  }>,
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const id = props.id ?? generatedId;
    const input = createElementSlot();
    const field = createElementSlot();
    const panel = createElementSlot();
    const messages = useMessages();
    const options = computed<ComboboxOption[]>(() =>
      props.items.map(({ value, label, keywords, disabled }) => ({ value, label, keywords, disabled }))
    );
    const { snapshot, send } = useMachine(createComboboxMachine, () => ({
      items: options.value,
      value: props.modelValue,
      defaultValue: props.defaultValue,
      inputValue: props.inputValue,
      open: props.open,
      defaultOpen: props.defaultOpen,
      disabled: props.disabled,
      onValueChange: (value: string) => {
        emit('update:modelValue', value);
        emit('change', value);
      },
      onInputValueChange: (text: string) => emit('update:inputValue', text),
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));
    const control = createComboboxControl({
      id,
      send,
      getInput: () => input.value as HTMLInputElement | null,
    });

    useFloating({
      anchor: field,
      floating: panel,
      placement: () => ({ side: props.side, align: props.align, sideOffset: 6 }),
      matchWidth: true,
    });
    useOverlayLayer({
      id: control.listId,
      kind: 'listbox',
      open: () => snapshot.value.open,
      content: panel,
      anchor: field,
      onRequestClose: () => send({ type: 'CLOSE' }),
    });
    watch(
      () => [snapshot.value.open, snapshot.value.highlightedValue, panel.value],
      () => control.reveal(snapshot.value, panel.value),
      { flush: 'post' }
    );
    let stop = () => {};
    onMounted(() => {
      stop = onFormReset(input.value, () => {
        if (props.modelValue === undefined) {
          send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? null });
        }
        (input.value as HTMLInputElement).value = snapshot.value.inputValue;
      });
    });
    onBeforeUnmount(() => stop());

    return () => {
      const snap = snapshot.value;
      const content = {
        label: slotOr(slots.label as never, props.label),
        description: slotOr(slots.description as never, props.description),
        error: slotOr(slots.error as never, props.error),
      };
      const parts = control.connect(snap, {
        ...fieldView(content, props, attrs),
        placeholder: props.placeholder ?? messages().comboboxPlaceholder,
        clearLabel: messages().clear,
        toggleLabel: messages().showOptions,
      });
      const { className, style, rest } = withoutNaming(attrs);
      return h('div', { 'data-scope': 'combobox', 'data-part': 'root', class: ['mk-solid mk-solid-combobox', className], 'data-mode': __mkTheme.value.mode, 'data-preset': __mkTheme.value.preset, style }, [
        fieldLabel(parts, content.label),
        h('div', { ...toPartProps(parts.field), ref: elementRef(field) }, [
          h('input', mergeProps(toPartProps(parts.input), rest, { ref: elementRef(input) })),
          snap.inputValue && !props.disabled
            ? h('button', toPartProps(parts.clearTrigger), [closeIcon()])
            : null,
          h('button', toPartProps(parts.toggleTrigger), [chevronIcon()]),
        ]),
        props.name
          ? h('input', { type: 'hidden', name: props.name, value: snap.value ?? '', disabled: props.disabled })
          : null,
        ...fieldMessages(parts, content.error, content.description),
        snap.open
          ? h(Portal, null, () => [
              h('div', { ...toPartProps(parts.panel), ref: elementRef(panel), style: FLOATING_STYLE }, [
                h(
                  'div',
                  toPartProps(parts.listbox),
                  snap.filteredItems.map((option, index) =>
                    optionRow(
                      parts.getOption(index),
                      props.items.find((item) => item.value === option.value) ?? option,
                      option.value === snap.value,
                      slots.icon
                    )
                  )
                ),
                h('div', toPartProps(parts.empty), [
                  snap.filteredItems.length === 0
                    ? slotOr(slots.empty as never, props.emptyLabel ?? messages().noResults)
                    : null,
                ]),
              ]),
            ])
          : null,
      ]);
    };
  },
});
