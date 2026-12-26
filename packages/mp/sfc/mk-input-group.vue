<template>
  <view
    :class="rootClass"
    data-scope="input-group"
    :data-focused="focused && !disabled ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
    :data-readonly="readOnly ? 'true' : 'false'"
    :data-invalid="invalid ? 'true' : 'false'"
    :data-filled="filled ? 'true' : 'false'"
    :data-has-prefix="$slots.prefix ? 'true' : 'false'"
    :data-has-suffix="$slots.suffix || showClear ? 'true' : 'false'"
  >
    <view v-if="$slots.prefix" :class="`mk-${designId}-input-group__prefix`" data-part="prefix">
      <slot name="prefix" />
    </view>

    <input
      :class="`mk-${designId}-input-group__control`"
      data-part="control"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled || readOnly"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-readonly="readOnly ? 'true' : undefined"
      @focus="handleFocus"
      @blur="handleBlur"
      @input="handleInput"
    />

    <view
      v-if="showClear"
      :class="`mk-${designId}-input-group__clear`"
      data-part="clear"
      role="button"
      :aria-label="clearLabel"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleClear"
    >
      <text>×</text>
    </view>

    <view v-if="$slots.suffix" :class="`mk-${designId}-input-group__suffix`" data-part="suffix">
      <slot name="suffix" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkInputGroupProps {
  /** Zero-blur prefix/suffix/clearable input-group SFC template for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  clearLabel?: string;
}

const props = withDefaults(defineProps<MkInputGroupProps>(), {
  designId: 'solid',
  modelValue: '',
  placeholder: '',
  disabled: false,
  readOnly: false,
  invalid: false,
  clearable: false,
  clearLabel: 'Clear',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'focus'): void;
  (e: 'blur'): void;
  (e: 'clear'): void;
}>();

const focused = ref(false);
const filled = computed(() => props.modelValue.length > 0);
const showClear = computed(
  () => props.clearable && filled.value && !props.disabled && !props.readOnly
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-input-group__root`,
    focused.value && !props.disabled ? 'mk-focused' : '',
    props.disabled ? 'mk-disabled' : '',
    props.readOnly ? 'mk-readonly' : '',
    props.invalid ? 'mk-invalid' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleFocus() {
  if (props.disabled) return;
  focused.value = true;
  emit('focus');
}

function handleBlur() {
  focused.value = false;
  emit('blur');
}

function handleInput(event: { detail?: { value?: string } }) {
  if (props.disabled || props.readOnly) return;
  emit('update:modelValue', event.detail?.value ?? '');
}

function handleClear() {
  if (props.disabled || props.readOnly) return;
  emit('clear');
  emit('update:modelValue', '');
}
</script>
