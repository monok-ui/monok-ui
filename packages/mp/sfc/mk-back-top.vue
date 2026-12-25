<template>
  <view
    v-if="visible"
    :class="rootClass"
    role="button"
    :aria-label="ariaLabel || label || 'Back to top'"
    :aria-disabled="String(disabled)"
    :hover-class="disabled ? 'none' : 'mk-pressed'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <slot>
      <text v-if="icon" :class="`mk-${designId}-back-top__icon`" aria-hidden="true">
        {{ icon }}
      </text>
      <text v-if="label" :class="`mk-${designId}-back-top__label`">{{ label }}</text>
    </slot>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkBackTopPlacement = 'bottom-end' | 'bottom-start' | 'bottom-center';

export interface MkBackTopProps {
  /** Scroll-triggered BackToTop floating button SFC template for uni-app easycom. */
  designId?: string;
  scrollTop?: number;
  visibilityHeight?: number;
  icon?: string;
  label?: string;
  ariaLabel?: string;
  placement?: MkBackTopPlacement;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkBackTopProps>(), {
  designId: 'solid',
  scrollTop: 0,
  visibilityHeight: 240,
  icon: '↑',
  label: '',
  ariaLabel: 'Back to top',
  placement: 'bottom-end',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'click'): void;
  (e: 'back-top'): void;
}>();

const visible = computed(
  () => Number.isFinite(props.scrollTop) && props.scrollTop >= props.visibilityHeight
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-back-top__root`,
    `mk-placement-${props.placement}`,
    props.label ? 'mk-back-top-extended' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap() {
  if (props.disabled) return;
  emit('click');
  emit('back-top');
}
</script>
