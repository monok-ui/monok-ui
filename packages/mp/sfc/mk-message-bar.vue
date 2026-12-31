<template>
  <view :class="part('message-bar', 'root', { disabled, empty: currentValue.length === 0 })">
    <view v-if="$slots.leading" :class="part('message-bar', 'leading')">
      <slot name="leading" />
    </view>
    <view :class="part('message-bar', 'field', { disabled, 'has-text': canSend })">
      <textarea
        :class="part('message-bar', 'input')"
        :value="currentValue"
        :placeholder="resolvedPlaceholder"
        :placeholder-class="part('input', 'placeholder')"
        :disabled="disabled"
        :auto-height="true"
        :show-confirm-bar="false"
        confirm-type="send"
        :aria-label="resolvedPlaceholder"
        @input="onInput"
        @confirm="onSend"
      />
      <view
        v-if="canSend"
        :class="part('message-bar', 'send')"
        hover-class="mk-pressed"
        role="button"
        :aria-label="resolvedSendLabel"
        @tap="onSend"
      >
        <view :class="part('message-bar', 'send-arrow')" aria-hidden="true" />
      </view>
    </view>
    <view v-if="$slots.trailing" :class="part('message-bar', 'trailing')">
      <slot name="trailing" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkMessageBarProps {
  /** Controlled draft text. Use with `v-model`. */
  modelValue?: string;
  /** Initial draft text when uncontrolled. */
  defaultValue?: string;
  /** Placeholder and accessible label for the text input. */
  placeholder?: string;
  /** Accessible label for the round send button. */
  sendLabel?: string;
  /** Disables typing and sending. */
  disabled?: boolean;
}

/**
 * @slot leading - A control before the field, such as a button to add a photo.
 * @slot trailing - A control after the field.
 */
const props = withDefaults(defineProps<MkMessageBarProps>(), {
  modelValue: undefined,
  defaultValue: '',
  placeholder: undefined,
  sendLabel: undefined,
  disabled: false,
});

const emit = defineEmits<{
  /** The text changed by typing. */
  (e: 'update:modelValue', value: string): void;
  /** The send button or the send key was pressed. With `v-model` the text stays, so clear it here. */
  (e: 'send', text: string): void;
}>();

const innerValue = ref(props.defaultValue);
const currentValue = computed(() =>
  props.modelValue !== undefined ? props.modelValue : innerValue.value
);
const canSend = computed(() => !props.disabled && currentValue.value.trim().length > 0);
const resolvedPlaceholder = computed(() => props.placeholder ?? theme.value.messages.messagePlaceholder);
const resolvedSendLabel = computed(() => props.sendLabel ?? theme.value.messages.send);

function onInput(event: { detail?: { value?: string } }) {
  const next = event.detail?.value ?? '';
  if (props.modelValue === undefined) innerValue.value = next;
  emit('update:modelValue', next);
}

function onSend() {
  const text = currentValue.value;
  if (props.disabled || text.trim().length === 0) return;
  emit('send', text);
  if (props.modelValue === undefined) innerValue.value = '';
}
</script>
