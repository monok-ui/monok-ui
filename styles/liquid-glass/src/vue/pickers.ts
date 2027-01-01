import { computed, defineComponent, h, mergeProps, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type PropType, type Ref, type Slots, type StyleValue } from 'vue';
import {
  createDatePickerMachine, createFileUploadMachine, createPinInputMachine, createToggleGroupMachine, type RejectedFile, } from '@monok-ui/core';
import { connectDatePicker, connectFileUpload, connectPinField, connectToggleGroup, createFileStore, findFocusedDay, followFocusedDay, formatFileSize, getToday, getWeekStart, onFormReset, writeFiles, type FieldView } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useTranslator } from './theme.js';
import { createElementSlot, elementRef, FLOATING_STYLE, useFloating, useOverlayLayer } from '@monok-ui/adapters/vue';
import { alignProp, Portal, sideProp } from './overlay.js';
import {
  calendarIcon,
  chevronLeftIcon,
  chevronRightIcon,
  closeIcon,
  fieldLabel,
  fieldMessages,
  isShown,
  slotOr,
  uploadIcon,
  type SlotContent,
} from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

const shared = {
  /** Id of the field. Generated when left out. */
  id: { type: String, default: undefined },
  /** Field name for form submission. */
  name: { type: String, default: undefined },
  /** Visible label. Without it, pass `aria-label`. */
  label: { type: String, default: undefined },
  /** Help text. */
  description: { type: String, default: undefined },
  /** Error text below the field. Also marks the field invalid. */
  error: { type: String, default: undefined },
  /** Marks the field invalid without an error message. */
  invalid: { type: Boolean, default: false },
  /** Blocks the field. */
  disabled: { type: Boolean, default: false },
  /** Blocks form submission while the field is empty. A date picker only announces it as required. */
  required: { type: Boolean, default: false },
};

interface Texts {
  label: SlotContent;
  description: SlotContent;
  error: SlotContent;
}

function useField(
  props: Readonly<{ id?: string; label?: string; description?: string; error?: string }>,
  attrs: Record<string, unknown>,
  slots: Readonly<Slots>
) {
  const generatedId = useId();
  return {
    id: computed(() => props.id ?? generatedId),
    texts: (): Texts => ({
      label: slotOr(slots.label, props.label),
      description: slotOr(slots.description, props.description),
      error: slotOr(slots.error, props.error),
    }),
    view: (texts: Texts): FieldView => ({
      hasLabel: isShown(texts.label),
      hasDescription: isShown(texts.description),
      hasError: isShown(texts.error),
      ariaLabel: attrs['aria-label'] as string | undefined,
      ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
      ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
    }),
    /** Attributes for the control. The names were already used by `view`. */
    rest: () => {
      const { class: _class, style: _style, 'aria-label': _a, 'aria-labelledby': _b, 'aria-describedby': _c, ...rest } = attrs;
      return rest;
    },
    rootStyle: () => ({ class: attrs.class, style: attrs.style as StyleValue }),
  };
}

function useReset(element: Ref<Element | null>, onReset: () => void): void {
  let stop = () => {};
  onMounted(() => {
    stop = onFormReset(element.value, onReset);
  });
  onBeforeUnmount(() => stop());
}

/**
 * @event update:modelValue - The characters changed.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 */
export const PinInput = defineComponent({
  name: 'PinInput',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Number of characters. */
    length: { type: Number, default: 6 },
    /** Characters. Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial characters without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** Accepts digits only, and opens the number keyboard on phones. */
    numericOnly: { type: Boolean, default: true },
    /** Hides the characters. */
    mask: { type: Boolean, default: false },
    /** Keeps the characters visible but fixed. */
    readOnly: { type: Boolean, default: false },
  },
  emits: {
    'update:modelValue': (_value: string) => true,
    /** Once all characters are filled in. */
    complete: (_value: string) => true,
  },
  setup(props, { attrs, emit, expose, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const input = ref<HTMLInputElement | null>(null);
    const focused = ref(false);
    const { snapshot, send, machine } = useMachine(createPinInputMachine, () => ({
      length: props.length,
      value: props.modelValue,
      defaultValue: props.defaultValue,
      numericOnly: props.numericOnly,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange: (value: string) => emit('update:modelValue', value),
      onComplete: (value: string) => emit('complete', value),
    }));
    const writeValue = () => {
      const { value } = machine.getSnapshot();
      if (input.value && input.value.value !== value) input.value.value = value;
    };
    useReset(input, () => {
      if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? '' });
      writeValue();
    });
    expose({ input, focus: () => input.value?.focus() });

    return () => {
      const texts = field.texts();
      const parts = connectPinField(
        field.id.value,
        snapshot.value,
        send,
        {
          ...field.view(texts),
          name: props.name,
          numericOnly: props.numericOnly,
          mask: props.mask,
          required: props.required,
          invalid: props.invalid,
        },
        focused.value
      );
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        h('div', toPartProps(parts.field), [
          h('input', {
            ...mergeProps(toPartProps(parts.input), field.rest(), {
              onInput: () => void nextTick(writeValue),
              onFocus: () => (focused.value = true),
              onBlur: () => (focused.value = false),
            }),
            ref: input,
          }),
          ...snapshot.value.cells.map((cell, index) =>
            h('span', { key: index, ...toPartProps(parts.getCell(index)) }, cell && props.mask ? '•' : cell)
          ),
        ]),
        ...fieldMessages(parts, texts.error, texts.description),
      ]);
    };
  },
});

export interface VueToggleOption {
  /** Identifies the button. */
  value: string;
  /** Text of the button. */
  label: string;
  /** Name for screen readers, needed when the `item` slot shows only an icon. */
  ariaLabel?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
}

/**
 * @event update:modelValue - A button was pressed or released. Receives all pressed values.
 * @slot {{ item: VueToggleOption }} item - Content of a button, such as an icon, in place of its `label`.
 */
export const ToggleGroup = defineComponent({
  name: 'ToggleGroup',
  props: {
    /** Buttons in order. */
    items: { type: Array as PropType<VueToggleOption[]>, required: true },
    /** Pressed values. Use with `v-model`. */
    modelValue: { type: Array as PropType<string[]>, default: undefined },
    /** Initially pressed values without `v-model`. */
    defaultValue: { type: Array as PropType<string[]>, default: undefined },
    /** Lets several buttons stay pressed. */
    multiple: { type: Boolean, default: false },
    /** Keeps at least one button pressed. */
    required: { type: Boolean, default: false },
    /** Blocks every button. */
    disabled: { type: Boolean, default: false },
    /** Name of the group for screen readers. */
    label: { type: String, default: undefined },
  },
  emits: { 'update:modelValue': (_value: string[]) => true },
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const { snapshot, send } = useMachine(createToggleGroupMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      multiple: props.multiple,
      required: props.required,
      disabled: props.disabled,
      onValueChange: (value: string[]) => emit('update:modelValue', value),
    }));
    return () => {
      const parts = connectToggleGroup(snapshot.value, send, {
        label: props.label,
        labelledBy: attrs['aria-labelledby'] as string | undefined,
      });
      return h('div', toPartProps(parts.root, __mkTheme.value), props.items.map((item) =>
        h('button', { key: item.value, ...toPartProps(parts.getItem({ ...item, label: item.ariaLabel })) }, [
          slots.item?.({ item }) ?? item.label,
        ])
      ));
    };
  },
});

/**
 * @event update:modelValue - Another day was chosen.
 * @event update:open - The calendar opened or closed. Only reports it: there is no `open` prop.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 */
export const DatePicker = defineComponent({
  name: 'DatePicker',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Day as `YYYY-MM-DD`, or `null` when empty. Use with `v-model`. */
    modelValue: { type: String as PropType<string | null>, default: undefined },
    /** Initial day without `v-model`. */
    defaultValue: { type: String, default: undefined },
    /** First day that can be chosen, as `YYYY-MM-DD`. */
    min: { type: String, default: undefined },
    /** Last day that can be chosen, as `YYYY-MM-DD`. */
    max: { type: String, default: undefined },
    /** Returns true for a day that cannot be chosen. */
    isDateDisabled: { type: Function as PropType<(date: string) => boolean>, default: undefined },
    /** First day of the week. 0 is Sunday. Follows the language when left out. */
    weekStart: { type: Number, default: undefined },
    /** Text while no day is chosen. */
    placeholder: { type: String, default: undefined },
    /** Keeps the day visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Preferred side of the calendar. Flips when there is no room. */
    side: { ...sideProp, default: 'bottom' },
    /** Alignment along the field. */
    align: { ...alignProp, default: 'start' },
  },
  emits: {
    'update:modelValue': (_value: string | null) => true,
    'update:open': (_open: boolean) => true,
  },
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const trigger = createElementSlot();
    const panel = createElementSlot();
    const translator = useTranslator();
    // The server has another time zone and does not know the week of the reader's region.
    const mounted = ref(false);
    onMounted(() => (mounted.value = true));
    const firstDay = () => props.weekStart ?? (mounted.value ? getWeekStart(translator().locale) : 0);
    const { snapshot, send } = useMachine(createDatePickerMachine, () => ({
      value: props.modelValue,
      defaultValue: props.defaultValue,
      min: props.min,
      max: props.max,
      isDateDisabled: props.isDateDisabled,
      weekStart: firstDay(),
      today: mounted.value ? getToday() : undefined,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange: (value: string | null) => emit('update:modelValue', value),
      onOpenChange: (open: boolean) => emit('update:open', open),
    }));

    useFloating({
      anchor: trigger,
      floating: panel,
      placement: () => ({ side: props.side, align: props.align, sideOffset: 6 }),
    });
    useOverlayLayer({
      id: `${field.id.value}-panel`,
      kind: 'popover',
      open: () => snapshot.value.open,
      content: panel,
      anchor: trigger,
      initialFocus: () => findFocusedDay(panel.value, snapshot.value.focused),
      onRequestClose: () => send({ type: 'CLOSE' }),
    });
    watch(() => snapshot.value.focused, (date) => followFocusedDay(panel.value, date), { flush: 'post' });
    useReset(trigger, () => {
      if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultValue ?? null });
    });

    return () => {
      const texts = field.texts();
      const { locale, messages } = translator();
      const parts = connectDatePicker(field.id.value, snapshot.value, send, {
        ...field.view(texts),
        name: props.name,
        locale,
        weekStart: firstDay(),
        required: props.required,
        invalid: props.invalid,
        placeholder: props.placeholder ?? messages.chooseDate,
        previousLabel: messages.previousMonth,
        nextLabel: messages.nextMonth,
      });
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        h('button', { ...mergeProps(toPartProps(parts.trigger, __mkTheme.value), field.rest()), ref: elementRef(trigger) }, [
          h('span', { id: `${field.id.value}-value`, 'data-scope': 'date-picker', 'data-part': 'value', class: 'mk-glass-date-picker-value' }, parts.triggerText),
          calendarIcon(),
        ]),
        parts.hiddenInput ? h('input', toPartProps(parts.hiddenInput)) : null,
        ...fieldMessages(parts, texts.error, texts.description),
        snapshot.value.open
          ? h(Portal, null, () => [
              h('div', { ...toPartProps(parts.panel), ref: elementRef(panel), style: FLOATING_STYLE }, [
                h('div', toPartProps(parts.header), [
                  h('button', toPartProps(parts.previous), [chevronLeftIcon()]),
                  h('span', toPartProps(parts.title), parts.titleText),
                  h('button', toPartProps(parts.next), [chevronRightIcon()]),
                ]),
                h('table', toPartProps(parts.grid), [
                  h('thead', [
                    h('tr', parts.weekdays.map(({ short, long }) => h('th', { key: long, scope: 'col', abbr: long }, short))),
                  ]),
                  // Keyed by place, so the focused button survives a change of month.
                  h('tbody', snapshot.value.weeks.map((week, row) =>
                    h('tr', { key: row }, week.map((day, column) =>
                      h('td', { key: column, role: 'gridcell' }, [h('button', toPartProps(parts.getDay(day)), day.day)])
                    ))
                  )),
                ]),
              ]),
            ])
          : null,
      ]);
    };
  },
});

const REASONS = { type: 'fileWrongType', size: 'fileTooLarge', count: 'tooManyFiles' } as const;

/**
 * @slot default - Text inside the drop area, in place of the built-in one.
 * @slot label - Visible label, in place of the `label` prop.
 * @slot description - Help text below the field, in place of the `description` prop.
 * @slot error - Error text below the field, in place of the `error` prop. Also marks the field invalid.
 */
export const FileUpload = defineComponent({
  name: 'FileUpload',
  inheritAttrs: false,
  props: {
    ...shared,
    /** Accepted types, such as `.pdf` or `image/*`. */
    accept: { type: Array as PropType<string[]>, default: undefined },
    /** Largest size of one file, in bytes. */
    maxSize: { type: Number, default: undefined },
    /** How many files can be chosen. */
    maxFiles: { type: Number, default: 1 },
  },
  emits: {
    /** All chosen files, after every change. */
    change: (_files: File[]) => true,
    /** Files that were turned away, and why. */
    reject: (_rejected: RejectedFile[]) => true,
  },
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const field = useField(props, attrs, slots);
    const input = ref<HTMLInputElement | null>(null);
    const store = createFileStore();
    const rejected = ref<RejectedFile[]>([]);
    const translator = useTranslator();
    const { snapshot, send } = useMachine(createFileUploadMachine, () => ({
      accept: props.accept,
      maxSizeBytes: props.maxSize,
      maxFiles: props.maxFiles,
      disabled: props.disabled,
      onFilesChange: (files) => {
        rejected.value = [];
        emit('change', store.get(files));
      },
      onReject: (files) => {
        rejected.value = files;
        emit('reject', files);
      },
    }));
    watch(() => [snapshot.value.files, rejected.value], () => {
      store.keep(snapshot.value.files);
      writeFiles(input.value, store.get(snapshot.value.files));
    }, { flush: 'post' });
    useReset(input, () => {
      rejected.value = [];
      send({ type: 'CLEAR' });
    });

    return () => {
      const { locale, messages, t } = translator();
      const first = rejected.value[0];
      const texts = field.texts();
      if (!isShown(texts.error) && first) texts.error = t(REASONS[first.reason], { label: first.name });
      const parts = connectFileUpload(field.id.value, snapshot.value, send, store, {
        ...field.view(texts),
        name: props.name,
        accept: props.accept,
        required: props.required,
        invalid: props.invalid,
        multiple: props.maxFiles > 1,
        removeLabel: (file) => t('removeItem', { label: file }),
      });
      return h('div', { ...toPartProps(parts.root, __mkTheme.value), ...field.rootStyle() }, [
        fieldLabel(parts, texts.label),
        h('label', toPartProps(parts.dropzone), [
          h('input', { ...mergeProps(toPartProps(parts.input), field.rest()), ref: input }),
          uploadIcon(),
          h('span', slots.default?.() ?? [h('strong', messages.chooseFiles), ` ${messages.dropFiles}`]),
        ]),
        snapshot.value.files.length > 0
          ? h('ul', toPartProps(parts.list), snapshot.value.files.map((file) =>
              h('li', { key: file.id, 'data-scope': 'file-upload', 'data-part': 'item', class: 'mk-glass-file-upload-item' }, [
                h('span', { 'data-scope': 'file-upload', 'data-part': 'name', class: 'mk-glass-file-upload-name' }, file.name),
                h('span', { 'data-scope': 'file-upload', 'data-part': 'size', class: 'mk-glass-file-upload-size' }, formatFileSize(file.size, locale)),
                h('button', toPartProps(parts.getRemove(file)), [closeIcon()]),
              ])
            ))
          : null,
        ...fieldMessages(parts, texts.error, texts.description),
      ]);
    };
  },
});
