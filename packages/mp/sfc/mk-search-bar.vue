<template>
  <view :class="rootClass" role="search">
    <view :class="`mk-${designId}-search-bar__field`">
      <slot name="prefix" />
      <input
        :class="`mk-${designId}-search-bar__control`"
        type="text"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :confirm-type="confirmType"
        :aria-label="ariaLabel || placeholder"
        @input="handleInput"
        @compositionstart="handleCompositionStart"
        @compositionend="handleCompositionEnd"
        @focus="handleFocus"
        @blur="handleBlur"
        @confirm="handleConfirm"
      />
      <view
        v-if="clearable && modelValue && !disabled"
        :class="`mk-${designId}-search-bar__clear`"
        role="button"
        :aria-label="clearLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleClear"
      >
        <text>×</text>
      </view>
    </view>

    <view
      v-if="showCancel"
      :class="`mk-${designId}-search-bar__cancel`"
      role="button"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleCancel"
    >
      <text>{{ cancelLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkSearchBarProps {
  /** IME-safe search bar SFC template with clear & cancel actions for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  showCancel?: boolean;
  cancelLabel?: string;
  confirmType?: string;
}

const props = withDefaults(defineProps<MkSearchBarProps>(), {
  designId: 'solid',
  modelValue: '',
  placeholder: 'Search',
  ariaLabel: '',
  disabled: false,
  clearable: true,
  clearLabel: 'Clear search',
  showCancel: false,
  cancelLabel: 'Cancel',
  confirmType: 'search',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'search', value: string): void;
  (e: 'clear'): void;
  (e: 'cancel'): void;
  (e: 'focus', event: unknown): void;
  (e: 'blur', event: unknown): void;
}>();

const composing = ref(false);
const focused = ref(false);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-search-bar__root`,
    focused.value ? 'mk-state-focused' : '',
    composing.value ? 'mk-state-composing' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function readInputValue(event: unknown): string {
  const detail = (event as { detail?: { value?: string } } | null)?.detail;
  if (detail && typeof detail.value === 'string') return detail.value;
  const target = (event as { target?: { value?: string } } | null)?.target;
  return typeof target?.value === 'string' ? target.value : '';
}

function isImeEvent(event: unknown): boolean {
  const ev = event as {
    isComposing?: boolean;
    keyCode?: number;
    detail?: { isComposing?: boolean };
  } | null;
  return Boolean(
    composing.value || ev?.isComposing || ev?.detail?.isComposing || ev?.keyCode === 229
  );
}

function handleCompositionStart() {
  composing.value = true;
}

function handleCompositionEnd(event: unknown) {
  composing.value = false;
  emit('update:modelValue', readInputValue(event));
}

function handleInput(event: unknown) {
  if (isImeEvent(event)) return;
  emit('update:modelValue', readInputValue(event));
}

function handleConfirm(event: unknown) {
  if (isImeEvent(event)) return;
  emit('search', readInputValue(event) || props.modelValue);
}

function handleClear() {
  if (props.disabled) return;
  emit('update:modelValue', '');
  emit('clear');
}

function handleCancel() {
  if (props.disabled) return;
  emit('update:modelValue', '');
  emit('cancel');
}

function handleFocus(event: unknown) {
  focused.value = true;
  emit('focus', event);
}

function handleBlur(event: unknown) {
  focused.value = false;
  emit('blur', event);
}
</script>
