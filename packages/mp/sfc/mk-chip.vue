<template>
  <view
    :class="rootClass"
    role="button"
    :aria-pressed="selected ? 'true' : 'false'"
    :aria-disabled="disabled ? 'true' : undefined"
    :hover-class="!disabled ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <text v-if="prefix" :class="`mk-${designId}-chip__prefix`">{{ prefix }}</text>
    <slot>
      <text :class="`mk-${designId}-chip__label`">{{ label }}</text>
    </slot>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkChipVariant = 'surface' | 'soft' | 'outline';
export type MkChipSize = 'sm' | 'md';

export interface MkChipProps {
  /** Selectable filter/action chip SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  prefix?: string;
  selected?: boolean;
  disabled?: boolean;
  variant?: MkChipVariant;
  size?: MkChipSize;
}

const props = withDefaults(defineProps<MkChipProps>(), {
  designId: 'solid',
  label: '',
  prefix: '',
  selected: false,
  disabled: false,
  variant: 'surface',
  size: 'md',
});

const emit = defineEmits<{
  (e: 'update:selected', next: boolean): void;
  (e: 'click', event: unknown): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-chip__root`,
    `mk-variant-${props.variant}`,
    `mk-size-${props.size}`,
    props.selected ? 'mk-chip-selected' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap(event: unknown) {
  if (props.disabled) return;
  emit('update:selected', !props.selected);
  emit('click', event);
}
</script>
