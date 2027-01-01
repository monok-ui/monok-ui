<template>
  <mk-field :label="label" :description="description" :error="error">
    <view
      :class="triggerClass"
      role="combobox"
      :aria-label="label || ariaLabel"
      :aria-expanded="snapshot.open"
      :aria-disabled="disabled"
      @tap="onOpen"
    >
      <view :class="part('select', 'value')">
        <view v-if="$slots.icon && selectedItem" :class="part('select', 'icon')" aria-hidden="true">
          <slot name="icon" :item="selectedItem" />
        </view>
        <text>{{ snapshot.selectedOption?.label || placeholder || theme.messages.selectPlaceholder }}</text>
      </view>
      <text :class="part('select', 'chevron')" aria-hidden="true">▾</text>
    </view>
  </mk-field>
  <mk-popup :open="snapshot.open" :label="label || ariaLabel" @dismiss="onClose">
    <view :class="part('popup', 'heading')">{{ label || ariaLabel }}</view>
    <view :class="part('popup', 'close')" role="button" :aria-label="theme.messages.close" @tap="onClose">×</view>
    <view :class="part('popup', 'body')">
      <mk-options :items="items" :value="snapshot.value" :label="label || ariaLabel" @select="onSelect">
        <template v-if="$slots.icon" #icon="{ item }">
          <slot name="icon" :item="item" />
        </template>
      </mk-options>
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createSelectMachine } from '@monok-ui/core/select';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';
import MkOptions, { type MkOption } from './mk-options.vue';
import MkPopup from './mk-popup.vue';

const part = usePart();

export interface MkSelectProps {
  /** Options to choose from. */
  items: MkOption[];
  /** Chosen value. Use with `v-model`. An empty string means no choice. */
  modelValue?: string;
  /** Initial value without `v-model`. */
  defaultValue?: string;
  /** Visible label above the field. Also the heading of the open list. */
  label?: string;
  /** Help text below the field. */
  description?: string;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  /** Text shown before a value is chosen. Defaults to the built-in prompt. */
  placeholder?: string;
  /** Blocks the field. */
  disabled?: boolean;
  /** Name for screen readers and heading of the open list when there is no `label`. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkSelectProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  label: undefined,
  description: undefined,
  error: undefined,
  placeholder: undefined,
  disabled: false,
  ariaLabel: undefined,
});
/** @slot {{ item: MkOption }} icon - Optional leading icon for each option and the chosen value. */
const emit = defineEmits<{
  /** Another option was chosen. */
  (e: 'update:modelValue', value: string): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string): void;
}>();

const theme = useTheme();
const { snapshot, send } = useMachine(createSelectMachine, () => ({
  items: props.items,
  value: props.modelValue,
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  onValueChange: (value: string) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

const triggerClass = computed(() =>
  part('select', 'trigger', {
    state: snapshot.value.open ? 'open' : 'closed',
    invalid: Boolean(props.error),
    placeholder: !snapshot.value.selectedOption,
    disabled: props.disabled,
  })
);
const selectedItem = computed(() => props.items.find((item) => item.value === snapshot.value.value));
const onOpen = () => send({ type: 'OPEN' });
const onClose = () => send({ type: 'CLOSE' });
const onSelect = (value: string) => send({ type: 'SELECT', value });
</script>
