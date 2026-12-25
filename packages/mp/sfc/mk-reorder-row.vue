<template>
  <view
    :class="rootClass"
    role="listitem"
    :aria-disabled="disabled ? 'true' : undefined"
  >
    <view :class="`mk-${designId}-reorder-row__copy`">
      <slot>
        <text :class="`mk-${designId}-reorder-row__title`">{{ title }}</text>
        <text v-if="description" :class="`mk-${designId}-reorder-row__description`">
          {{ description }}
        </text>
      </slot>
    </view>

    <view :class="`mk-${designId}-reorder-row__actions`" role="group">
      <button
        :class="upClass"
        :disabled="!canMoveUp"
        :aria-label="moveUpAriaLabel"
        :hover-class="canMoveUp ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="moveUp"
      >
        {{ moveUpLabel }}
      </button>
      <button
        :class="downClass"
        :disabled="!canMoveDown"
        :aria-label="moveDownAriaLabel"
        :hover-class="canMoveDown ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="moveDown"
      >
        {{ moveDownLabel }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkReorderRowProps {
  /** WCAG 2.5.7 single-pointer Move Up / Move Down reorder row SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  description?: string;
  index: number;
  total: number;
  disabled?: boolean;
  moveUpLabel?: string;
  moveDownLabel?: string;
}

const props = withDefaults(defineProps<MkReorderRowProps>(), {
  designId: 'solid',
  title: '',
  description: '',
  disabled: false,
  moveUpLabel: 'Move Up',
  moveDownLabel: 'Move Down',
});

const emit = defineEmits<{
  (e: 'move-up', index: number): void;
  (e: 'move-down', index: number): void;
  (e: 'move', payload: { fromIndex: number; toIndex: number }): void;
}>();

const canMoveUp = computed(() => !props.disabled && props.index > 0);
const canMoveDown = computed(() => !props.disabled && props.index < props.total - 1);

const moveUpAriaLabel = computed(() =>
  props.title ? `Move ${props.title} up` : `Move item ${props.index + 1} up`
);
const moveDownAriaLabel = computed(() =>
  props.title ? `Move ${props.title} down` : `Move item ${props.index + 1} down`
);

const rootClass = computed(() =>
  [`mk-${props.designId}-reorder-row__root`, props.disabled ? 'mk-state-disabled' : '']
    .filter(Boolean)
    .join(' ')
);
const upClass = computed(() =>
  [`mk-${props.designId}-reorder-row__btn`, !canMoveUp.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);
const downClass = computed(() =>
  [`mk-${props.designId}-reorder-row__btn`, !canMoveDown.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function moveUp(): void {
  if (!canMoveUp.value) return;
  emit('move-up', props.index);
  emit('move', { fromIndex: props.index, toIndex: props.index - 1 });
}

function moveDown(): void {
  if (!canMoveDown.value) return;
  emit('move-down', props.index);
  emit('move', { fromIndex: props.index, toIndex: props.index + 1 });
}
</script>
