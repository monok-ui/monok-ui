<template>
  <view
    :class="rootClass"
    role="search"
    data-scope="search-field"
    :data-has-value="String(snapshot.hasValue)"
    :data-disabled="String(snapshot.disabled)"
  >
    <view :class="`mk-${designId}-search-field__box`">
      <slot name="prefix" />
      <input
        :class="`mk-${designId}-search-field__input`"
        type="text"
        :value="snapshot.value"
        :placeholder="placeholder"
        :disabled="snapshot.disabled || snapshot.readOnly"
        :confirm-type="confirmType"
        :aria-label="ariaLabel || placeholder"
        @input="handleInput"
        @compositionstart="handleCompositionStart"
        @compositionend="handleCompositionEnd"
        @confirm="handleConfirm"
      />
      <view
        v-if="snapshot.showClear"
        :class="`mk-${designId}-search-field__clear`"
        role="button"
        :aria-label="clearLabel"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleClear"
      >
        <text>×</text>
      </view>
    </view>

    <view
      v-if="showRecent && snapshot.recentQueries.length > 0"
      :class="`mk-${designId}-search-field__recent`"
      role="list"
      :aria-label="recentLabel"
    >
      <view
        v-for="item in snapshot.recentQueries"
        :key="item"
        :class="`mk-${designId}-search-field__recent-item`"
        role="button"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handlePickRecent(item)"
      >
        <text>{{ item }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpSearchFieldModel,
  type MpSearchFieldSnapshot,
} from '@monok-ui/mp/search-field';

export interface MkSearchFieldProps {
  /** Zero-DOM IME-safe SearchField SFC template with recent queries for uni-app easycom. */
  designId?: string;
  modelValue?: string;
  placeholder?: string;
  ariaLabel?: string;
  clearLabel?: string;
  recentLabel?: string;
  confirmType?: string;
  disabled?: boolean;
  readOnly?: boolean;
  maxRecent?: number;
  defaultRecent?: string[];
  showRecent?: boolean;
}

const props = withDefaults(defineProps<MkSearchFieldProps>(), {
  designId: 'solid',
  modelValue: '',
  placeholder: 'Search',
  ariaLabel: '',
  clearLabel: 'Clear search',
  recentLabel: 'Recent searches',
  confirmType: 'search',
  disabled: false,
  readOnly: false,
  maxRecent: 5,
  defaultRecent: () => [],
  showRecent: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'submit', value: string): void;
  (e: 'clear'): void;
}>();

const composing = ref(false);

const model = createMpSearchFieldModel({
  defaultValue: props.modelValue,
  disabled: props.disabled,
  readOnly: props.readOnly,
  maxRecent: props.maxRecent,
  defaultRecent: props.defaultRecent,
  onValueChange: (next) => emit('update:modelValue', next),
  onSubmit: (query) => emit('submit', query),
  onClear: () => emit('clear'),
});

const snapshot = ref<MpSearchFieldSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    if (next !== snapshot.value.value) {
      model.setValue(next ?? '');
    }
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

watch(
  () => props.readOnly,
  (next) => {
    model.setReadOnly(Boolean(next));
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-search-field__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
    snapshot.value.readOnly ? 'mk-readonly' : '',
    composing.value ? 'mk-composing' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function readEventValue(event: unknown): string {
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
  model.setValue(readEventValue(event));
}

function handleInput(event: unknown) {
  if (isImeEvent(event)) return;
  model.setValue(readEventValue(event));
}

function handleConfirm(event: unknown) {
  if (isImeEvent(event)) return;
  const raw = readEventValue(event);
  if (raw && raw !== snapshot.value.value) {
    model.setValue(raw);
  }
  model.submit(false);
}

function handleClear() {
  model.clear();
}

function handlePickRecent(query: string) {
  model.pickRecent(query);
}
</script>
