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
      <text :class="part('select', 'value')">{{ snapshot.selectedOption?.label || placeholder || theme.messages.comboboxPlaceholder }}</text>
      <text :class="part('select', 'chevron')" aria-hidden="true">▾</text>
    </view>
  </mk-field>
  <mk-popup :open="snapshot.open" :label="label || ariaLabel" @dismiss="onClose">
    <view :class="part('popup', 'heading')">{{ label || ariaLabel }}</view>
    <view :class="part('popup', 'close')" role="button" :aria-label="theme.messages.close" @tap="onClose">×</view>
    <view :class="part('input', 'field')" style="margin-bottom: 8px">
      <input
        :class="part('input', 'control')"
        :value="snapshot.inputValue"
        :focus="snapshot.open"
        :placeholder="theme.messages.comboboxPlaceholder"
        :placeholder-class="part('input', 'placeholder')"
        confirm-type="search"
        :aria-label="theme.messages.search"
        @input="onInput"
        @confirm="send({ type: 'SELECT' })"
      />
      <view v-if="snapshot.inputValue" :class="part('input', 'clear-trigger')" role="button" @tap="send({ type: 'CLEAR' })">
        {{ theme.messages.clear }}
      </view>
    </view>
    <view :class="part('popup', 'body')">
      <mk-options :items="visible" :value="snapshot.value" :label="label || ariaLabel" @select="onSelect" />
      <view v-if="visible.length === 0" :class="part('popup', 'row')" role="status">
        {{ emptyLabel || theme.messages.noResults }}
      </view>
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createComboboxMachine } from '@monok-ui/core/combobox';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';
import MkOptions, { type MkOption } from './mk-options.vue';
import MkPopup from './mk-popup.vue';

const part = usePart();

export interface MkComboboxProps {
  /** Options to search. `keywords` match without being shown. */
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
  /** Text shown before a value is chosen. Defaults to the built-in word for search. */
  placeholder?: string;
  /** Blocks the field. */
  disabled?: boolean;
  /** Name for screen readers and heading of the open list when there is no `label`. */
  ariaLabel?: string;
  /** Shown when nothing matches. */
  emptyLabel?: string;
}

const props = withDefaults(defineProps<MkComboboxProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  label: undefined,
  description: undefined,
  error: undefined,
  placeholder: undefined,
  disabled: false,
  ariaLabel: undefined,
});
const emit = defineEmits<{
  /** An option was chosen, or the search text was cleared, which sends an empty string. */
  (e: 'update:modelValue', value: string): void;
  /** Fires together with `update:modelValue`, for use without `v-model`. */
  (e: 'change', value: string): void;
}>();

const theme = useTheme();
const options = computed(() =>
  props.items.map(({ value, label, keywords, disabled }) => ({ value, label, keywords, disabled }))
);
const { snapshot, send } = useMachine(createComboboxMachine, () => ({
  items: options.value,
  value: props.modelValue,
  defaultValue: props.defaultValue,
  disabled: props.disabled,
  onValueChange: (value: string) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
}));

const visible = computed(() =>
  snapshot.value.filteredItems.map(
    (option) => props.items.find((item) => item.value === option.value) ?? option
  )
);
const onInput = (event: { detail: { value: string } }) =>
  send({ type: 'INPUT', value: event.detail.value });
const triggerClass = computed(() =>
  part('select', 'trigger', {
    state: snapshot.value.open ? 'open' : 'closed',
    invalid: Boolean(props.error),
    placeholder: !snapshot.value.selectedOption,
    disabled: props.disabled,
  })
);
const onOpen = () => send({ type: 'OPEN' });
const onClose = () => send({ type: 'CLOSE' });
const onSelect = (value: string) => send({ type: 'SELECT', value });
</script>
