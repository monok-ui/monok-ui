import { computed, defineComponent, h, mergeProps, onBeforeUnmount, onMounted, ref, useId, type PropType, type Slots, type StyleValue } from 'vue';
import { createCheckboxMachine, createSwitchMachine, type CheckedState } from '@monok-ui/core';
import { connectCheckboxField, connectSwitchField, onFormReset, type ToggleParts, type ToggleView } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { checkIcon, fieldLabel, isShown, minusIcon, slotOr, type SlotContent } from './render.js';
import { useMachine } from '@monok-ui/adapters/vue';

interface SharedProps {
  id?: string;
  name?: string;
  value: string;
  label?: string;
  description?: string;
  required?: boolean;
}

/** The parts Checkbox and Switch have in common: ids, form reset and layout. */
function useToggle(
  props: Readonly<SharedProps>,
  context: { attrs: Record<string, unknown>; slots: Readonly<Slots> },
  behavior: {
    connect: (id: string, view: ToggleView) => ToggleParts;
    /** Restores the default state without telling the parent. */
    reset: () => void;
    isChecked: () => boolean;
    indicator: () => SlotContent;
  }
) {
  const { attrs, slots } = context;
  const generatedId = useId();
  const id = computed(() => props.id ?? generatedId);
  const button = ref<HTMLButtonElement | null>(null);
  const native = ref<HTMLInputElement | null>(null);
  let stop = () => {};
  onMounted(() => {
    stop = onFormReset(button.value, () => {
      behavior.reset();
      if (native.value) native.value.checked = behavior.isChecked();
    });
  });
  onBeforeUnmount(() => stop());

  return () => {
    const label = slotOr(slots.default, props.label);
    const description = slotOr(slots.description, props.description);
    const { class: className, style, ...rest } = attrs;
    const parts = behavior.connect(id.value, {
      name: props.name,
      value: props.value,
      required: props.required,
      hasLabel: isShown(label),
      hasDescription: isShown(description),
      ariaLabel: attrs['aria-label'] as string | undefined,
      ariaLabelledBy: attrs['aria-labelledby'] as string | undefined,
      ariaDescribedBy: attrs['aria-describedby'] as string | undefined,
    });
    const own = toPartProps(parts.toggle);
    const __rp = toPartProps(parts.root, useTheme().value);
    return h('div', { ...__rp, class: [__rp.class, className], style: style as StyleValue }, [
      parts.nativeInput ? h('input', { ...toPartProps(parts.nativeInput), ref: native }) : null,
      h(
        'button',
        { ...mergeProps(own, rest), 'aria-describedby': own['aria-describedby'] as string, ref: button },
        [h('span', toPartProps(parts.indicator), [behavior.indicator()])]
      ),
      isShown(label) || isShown(description)
        ? h('span', toPartProps(parts.text), [
            fieldLabel(parts, label),
            isShown(description) ? h('span', toPartProps(parts.description), [description]) : null,
          ])
        : null,
    ]);
  };
}

/**
 * @event update:modelValue - The box was checked or unchecked. A click on `indeterminate` checks it.
 * @event change - Fires together with `update:modelValue`, for use without `v-model`.
 * @slot default - Clickable label, in place of the `label` prop.
 * @slot description - Help text below the label, in place of the `description` prop.
 */
export const Checkbox = defineComponent({
  name: 'Checkbox',
  inheritAttrs: false,
  props: {
    /** Id of the checkbox. Generated when left out. */
    id: { type: String, default: undefined },
    /** State. Use with `v-model`. `indeterminate` shows a dash. */
    modelValue: { type: [Boolean, String] as PropType<CheckedState>, default: undefined },
    /** Initial state without `v-model`. */
    defaultChecked: { type: [Boolean, String] as PropType<CheckedState>, default: false },
    /** Blocks the checkbox. */
    disabled: { type: Boolean, default: false },
    /** Keeps the state visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Blocks form submission until checked. Needs `name`. */
    required: { type: Boolean, default: false },
    /** Field name for form submission. */
    name: { type: String, default: undefined },
    /** Submitted value when checked. */
    value: { type: String, default: 'on' },
    /** Clickable label. */
    label: { type: String, default: undefined },
    /** Help text below the label. */
    description: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const { snapshot, send, machine } = useMachine(createCheckboxMachine, () => ({
      checked: props.modelValue,
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      onCheckedChange: (next: CheckedState) => {
        emit('update:modelValue', next);
        emit('change', next);
      },
    }));
    return useToggle(props, { attrs, slots }, {
      connect: (id, view) => connectCheckboxField(id, snapshot.value, send, view),
      reset: () => {
        if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultChecked });
      },
      isChecked: () => machine.getSnapshot().checked === true,
      indicator: () => (snapshot.value.indeterminate ? minusIcon() : checkIcon()),
    });
  },
});

/**
 * @event update:modelValue - The switch was turned on or off.
 * @event change - Fires together with `update:modelValue`, for use without `v-model`.
 * @slot default - Clickable label, in place of the `label` prop.
 * @slot description - Help text below the label, in place of the `description` prop.
 */
export const Switch = defineComponent({
  name: 'Switch',
  inheritAttrs: false,
  props: {
    /** Id of the switch. Generated when left out. */
    id: { type: String, default: undefined },
    /** State. Use with `v-model`. */
    modelValue: { type: Boolean, default: undefined },
    /** Initial state without `v-model`. */
    defaultChecked: { type: Boolean, default: false },
    /** Blocks the switch. */
    disabled: { type: Boolean, default: false },
    /** Keeps the state visible but fixed. */
    readOnly: { type: Boolean, default: false },
    /** Field name for form submission. */
    name: { type: String, default: undefined },
    /** Submitted value when on. */
    value: { type: String, default: 'on' },
    /** Clickable label. */
    label: { type: String, default: undefined },
    /** Help text below the label. */
    description: { type: String, default: undefined },
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { attrs, emit, slots }) {
    const __mkTheme = useTheme();
    const { snapshot, send, machine } = useMachine(createSwitchMachine, () => ({
      checked: props.modelValue,
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onCheckedChange: (next: boolean) => {
        emit('update:modelValue', next);
        emit('change', next);
      },
    }));
    return useToggle(props, { attrs, slots }, {
      connect: (id, view) => connectSwitchField(id, snapshot.value, send, view),
      reset: () => {
        if (props.modelValue === undefined) send({ type: 'SYNC_EXTERNAL', value: props.defaultChecked });
      },
      isChecked: () => machine.getSnapshot().checked,
      indicator: () => null,
    });
  },
});
