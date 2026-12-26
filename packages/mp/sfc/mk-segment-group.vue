<template>
  <view
    :class="rootClass"
    role="radiogroup"
    :aria-label="label"
    :aria-orientation="snapshot.orientation"
    data-scope="segment-group"
    :data-orientation="snapshot.orientation"
    :data-dir="snapshot.dir"
    :data-disabled="String(snapshot.disabled)"
  >
    <view
      v-for="entry in snapshot.items"
      :key="entry.value"
      :class="[
        `mk-${designId}-segment-group__item`,
        snapshot.value === entry.value ? 'mk-checked' : 'mk-unchecked',
        entry.disabled || snapshot.disabled ? 'mk-disabled' : '',
      ]"
      role="radio"
      :aria-checked="String(snapshot.value === entry.value)"
      :aria-disabled="entry.disabled || snapshot.disabled ? 'true' : undefined"
      :data-state="snapshot.value === entry.value ? 'checked' : 'unchecked'"
      :hover-class="entry.disabled || snapshot.disabled ? '' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleSelect(entry)"
    >
      <text>{{ entry.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpSegmentGroupModel,
  type MpSegmentGroupDirection,
  type MpSegmentGroupItem,
  type MpSegmentGroupKey,
  type MpSegmentGroupOrientation,
  type MpSegmentGroupSnapshot,
} from '@monok-ui/mp/segment-group';

export interface MkSegmentGroupProps {
  /** Zero-DOM radiogroup segment control SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  items: MpSegmentGroupItem[];
  modelValue?: string;
  orientation?: MpSegmentGroupOrientation;
  direction?: MpSegmentGroupDirection;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkSegmentGroupProps>(), {
  designId: 'solid',
  label: 'Segment group',
  orientation: 'horizontal',
  direction: 'ltr',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', nextValue: string): void;
  (e: 'change', nextValue: string): void;
}>();

const model = createMpSegmentGroupModel({
  items: props.items,
  defaultValue: props.modelValue,
  orientation: props.orientation,
  dir: props.direction,
  disabled: props.disabled,
  onValueChange: (nextValue) => {
    emit('update:modelValue', nextValue);
    emit('change', nextValue);
  },
});

const snapshot = ref<MpSegmentGroupSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.items,
  (nextItems) => {
    model.setItems(nextItems);
  },
  { deep: true }
);

watch(
  () => props.modelValue,
  (nextValue) => {
    if (nextValue !== undefined && nextValue !== snapshot.value.value) {
      model.select(nextValue);
    }
  }
);

watch(
  () => props.orientation,
  (next) => {
    model.setOrientation(next);
  }
);

watch(
  () => props.direction,
  (next) => {
    model.setDir(next);
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-segment-group__root`,
    `mk-orientation-${snapshot.value.orientation}`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSelect(entry: MpSegmentGroupItem) {
  if (snapshot.value.disabled || entry.disabled) return;
  model.select(entry.value);
}

defineExpose({
  select: (nextValue: string) => model.select(nextValue),
  handleKey: (action: MpSegmentGroupKey) => model.handleKey(action),
});
</script>
