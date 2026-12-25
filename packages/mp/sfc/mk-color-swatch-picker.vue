<template>
  <view
    :class="rootClass"
    role="radiogroup"
    :aria-label="label || 'Color swatches'"
    data-scope="color-swatch-picker"
    :data-dir="snapshot.direction"
    :data-disabled="String(snapshot.disabled)"
  >
    <view
      v-for="(item, idx) in snapshot.items"
      :key="`${item.value}-${idx}`"
      :class="swatchClass(item.selected, item.disabled)"
      :style="{ backgroundColor: item.value, color: item.textColor }"
      role="radio"
      :aria-checked="String(item.selected)"
      :aria-disabled="item.disabled ? 'true' : undefined"
      :aria-label="item.label"
      :data-selected="String(item.selected)"
      :data-value="item.value"
      :hover-class="item.disabled ? '' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleSelect(idx)"
    >
      <text
        v-if="item.selected"
        :class="`mk-${designId}-color-swatch-picker__check`"
        aria-hidden="true"
      >
        ✓
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpColorSwatchModel,
  type MpColorSwatchItem,
  type MpColorSwatchSnapshot,
  type MpSwatchDirection,
} from '@monok-ui/mp/color-swatch';

export interface MkColorSwatchPickerProps {
  /** Zero-DOM ColorSwatchPicker SFC template with WCAG readable checkmark for uni-app easycom. */
  designId?: string;
  swatches: MpColorSwatchItem[];
  modelValue?: string | null;
  columns?: number;
  direction?: MpSwatchDirection;
  disabled?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkColorSwatchPickerProps>(), {
  designId: 'solid',
  modelValue: null,
  columns: 4,
  direction: 'ltr',
  disabled: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string, item: MpColorSwatchItem): void;
}>();

const model = createMpColorSwatchModel({
  swatches: props.swatches,
  defaultValue: props.modelValue,
  columns: props.columns,
  direction: props.direction,
  disabled: props.disabled,
  onValueChange: (hex, item) => {
    emit('update:modelValue', hex);
    emit('change', hex, item);
  },
});

const snapshot = ref<MpColorSwatchSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.modelValue,
  (next) => {
    if (next && next.toUpperCase() !== snapshot.value.selectedValue) {
      model.select(next);
    }
  }
);

watch(
  () => props.columns,
  (next) => {
    model.setColumns(next);
  }
);

watch(
  () => props.direction,
  (next) => {
    model.setDirection(next === 'rtl' ? 'rtl' : 'ltr');
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-color-swatch-picker__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function swatchClass(selected: boolean, isDisabled: boolean): string {
  return [
    `mk-${props.designId}-color-swatch-picker__swatch`,
    selected ? 'mk-swatch-selected' : '',
    isDisabled ? 'mk-swatch-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleSelect(idx: number) {
  model.selectIndex(idx);
}
</script>
