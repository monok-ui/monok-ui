import {
  computed,
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  type PropType,
} from 'vue';
import { applyWheelDateSelection, attachWheelColumn, buildWheelDatePickerModel, clearWheelTypeahead, connectWheelPicker, createWheelTypeahead, resolveWheelValue, type WheelColumn, type WheelDatePickerMode, type WheelItem, type WheelValue } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { useTranslator } from './theme.js';

export type { WheelColumn, WheelDatePickerMode, WheelItem, WheelValue };

/**
 * @event update:modelValue - A column changed. Receives the values of all columns.
 */
export const WheelPicker = defineComponent({
  name: 'WheelPicker',
  inheritAttrs: false,
  props: {
    /** Id of the picker. The ids of its options start with it. */
    id: { type: String, default: undefined },
    /** Column definitions displayed side by side. */
    columns: { type: Array as PropType<readonly WheelColumn[]>, required: true },
    /** Controlled selected value per column id. Use with `v-model`. */
    modelValue: { type: Object as PropType<WheelValue>, default: undefined },
    /** Initial selected value per column id without `v-model`. */
    defaultValue: { type: Object as PropType<WheelValue>, default: undefined },
    /** Disables interaction across all columns. */
    disabled: { type: Boolean, default: false },
    /** Accessible name for the wheel group. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit }) {
    const __mkTheme = useTheme();
    const generatedId = useId();
    const translator = useTranslator();
    const innerValue = ref<WheelValue>(resolveWheelValue(props.columns, props.defaultValue));
    const currentValue = computed(() =>
      resolveWheelValue(props.columns, props.modelValue !== undefined ? props.modelValue : innerValue.value)
    );

    const listEls = new Map<string, HTMLElement>();
    const controllers = new Map<string, ReturnType<typeof attachWheelColumn>>();
    const typeahead = createWheelTypeahead();

    const commit = (columnId: string, nextItemValue: string) => {
      const prev = currentValue.value;
      if (prev[columnId] === nextItemValue) return;
      const next = { ...prev, [columnId]: nextItemValue };
      if (props.modelValue === undefined) innerValue.value = next;
      emit('update:modelValue', next);
    };

    const syncControllers = () => {
      for (const [colId, ctrl] of controllers) {
        if (!props.columns.some((col) => col.id === colId)) {
          ctrl.destroy();
          controllers.delete(colId);
        }
      }
      for (const col of props.columns) {
        const el = listEls.get(col.id);
        if (!el || controllers.has(col.id)) continue;
        controllers.set(
          col.id,
          attachWheelColumn(el, {
            getItems: () => props.columns.find((entry) => entry.id === col.id)?.items ?? [],
            onSnap: (itemValue) => commit(col.id, itemValue),
          })
        );
      }
      const val = currentValue.value;
      for (const col of props.columns) {
        const idx = col.items.findIndex((item) => item.value === val[col.id]);
        controllers.get(col.id)?.syncIndex(idx >= 0 ? idx : 0);
      }
    };

    onMounted(syncControllers);
    onUpdated(syncControllers);
    onBeforeUnmount(() => {
      clearWheelTypeahead(typeahead);
      for (const ctrl of controllers.values()) ctrl.destroy();
      controllers.clear();
    });

    return () => {
      const { messages } = translator();
      const { 'aria-label': attrLabel, ...rest } = attrs;
      const parts = connectWheelPicker(
        {
          id: props.id ?? generatedId,
          columns: props.columns,
          value: currentValue.value,
          disabled: props.disabled,
          label: props.ariaLabel ?? (attrLabel as string | undefined) ?? messages.wheelPicker,
          onSelect: (columnId, itemValue, index) => {
            commit(columnId, itemValue);
            controllers.get(columnId)?.syncIndex(index);
          },
        },
        typeahead
      );

      return h(
        'div',
        mergeProps(toPartProps(parts.root, __mkTheme.value), rest, props.id ? { id: props.id } : {}),
        [
          h('div', toPartProps(parts.highlight)),
          ...props.columns.map((column) =>
            h('div', { key: column.id, ...toPartProps(parts.getColumn(column)) }, [
              h(
                'div',
                {
                  ...toPartProps(parts.getList(column)),
                  ref: (el: unknown) => {
                    if (el instanceof HTMLElement) listEls.set(column.id, el);
                    else listEls.delete(column.id);
                  },
                },
                column.items.map((item, index) =>
                  h('div', { key: item.value, ...toPartProps(parts.getItem(column, item, index)) }, [
                    h('span', toPartProps(parts.getItemLabel()), item.label),
                  ])
                )
              ),
              column.suffix ? h('span', toPartProps(parts.getSuffix()), column.suffix) : null,
            ])
          ),
        ]
      );
    };
  },
});

/**
 * @event update:modelValue - Another date or time was chosen. Receives it in the ISO format of `mode`.
 */
export const WheelDatePicker = defineComponent({
  name: 'WheelDatePicker',
  inheritAttrs: false,
  props: {
    /** Selects date only, time only, or combined date and time wheels. */
    mode: { type: String as PropType<WheelDatePickerMode>, default: 'date' },
    /** Controlled ISO value (`YYYY-MM-DD`, `HH:mm`, or `YYYY-MM-DDTHH:mm`). Use with `v-model`. */
    modelValue: { type: String, default: undefined },
    /** Initial ISO value when uncontrolled. */
    defaultValue: { type: String, default: undefined },
    /** Minimum selectable ISO date/time string. */
    min: { type: String, default: undefined },
    /** Maximum selectable ISO date/time string. */
    max: { type: String, default: undefined },
    /** Interval in minutes for the minute wheel. */
    minuteStep: { type: Number, default: 1 },
    /** Optional BCP-47 locale override for month names, column order, digits and hour cycle. */
    locale: { type: String, default: undefined },
    /** Disables interaction across all wheels. */
    disabled: { type: Boolean, default: false },
    /** Accessible name for the picker group. */
    ariaLabel: { type: String, default: undefined },
  },
  emits: ['update:modelValue'],
  setup(props, { attrs, emit }) {
    const __mkTheme = useTheme();
    const translator = useTranslator();
    const innerValue = ref<string | undefined>(props.defaultValue);

    const model = computed(() => {
      const i18n = translator();
      return buildWheelDatePickerModel({
        mode: props.mode,
        value: props.modelValue !== undefined ? props.modelValue : innerValue.value,
        locale: props.locale ?? i18n.locale,
        min: props.min,
        max: props.max,
        minuteStep: props.minuteStep,
        labels: {
          year: i18n.messages.year,
          month: i18n.messages.month,
          day: i18n.messages.day,
          hour: i18n.messages.hour,
          minute: i18n.messages.minute,
          dayPeriod: i18n.messages.dayPeriod,
        },
      });
    });

    const handleChange = (nextWheel: WheelValue) => {
      const current = model.value;
      let changedCol: string | null = null;
      for (const col of current.columns) {
        if (nextWheel[col.id] !== current.wheelValue[col.id]) {
          changedCol = col.id;
          break;
        }
      }
      if (!changedCol) return;
      const selected = nextWheel[changedCol];
      if (selected === undefined) return;
      const nextIso = applyWheelDateSelection({
        mode: props.mode,
        current: current.parts,
        columnId: changedCol,
        selectedValue: selected,
        is12Hour: current.is12Hour,
        min: props.min,
        max: props.max,
      });
      if (props.modelValue === undefined) innerValue.value = nextIso;
      if (nextIso !== current.formattedValue) emit('update:modelValue', nextIso);
    };

    return () => {
      const { messages } = translator();
      const { 'aria-label': attrLabel, ...rest } = attrs;
      const defaultLabel =
        props.mode === 'time'
          ? messages.timePicker
          : props.mode === 'datetime'
            ? messages.dateTimePicker
            : messages.datePicker;

      return h(WheelPicker, {
        ...rest,
        columns: model.value.columns,
        modelValue: model.value.wheelValue,
        disabled: props.disabled,
        ariaLabel: props.ariaLabel ?? (attrLabel as string | undefined) ?? defaultLabel,
        'data-picker-mode': props.mode,
        'onUpdate:modelValue': handleChange,
      });
    };
  },
});
