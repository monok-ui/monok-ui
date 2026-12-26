<template>
  <!-- WeChat needs root-portal to lift a popup out of scrolling and transformed parents. -->
  <!-- #ifdef MP-WEIXIN -->
  <root-portal v-if="open">
    <view :class="theme.classes">
      <view v-if="mask !== 'none'" :class="maskClass" @tap="emit('dismiss')" @touchmove.stop.prevent="noop" />
      <view :class="panelClass" :style="panelStyle" :role="role" :aria-label="label" :aria-modal="mask === 'dim'">
        <slot />
      </view>
    </view>
  </root-portal>
  <!-- #endif -->
  <!-- #ifndef MP-WEIXIN -->
  <view v-if="open" :class="theme.classes">
    <view v-if="mask !== 'none'" :class="maskClass" @tap="emit('dismiss')" @touchmove.stop.prevent="noop" />
    <view :class="panelClass" :style="panelStyle" :role="role" :aria-label="label" :aria-modal="mask === 'dim'">
      <slot />
    </view>
  </view>
  <!-- #endif -->
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();

/** Building block of every popup: a mask and a panel above the page. */
export interface MkPopupProps {
  open: boolean;
  placement?: 'sheet' | 'center' | 'anchored';
  /** `clear` catches touches without dimming the page. */
  mask?: 'dim' | 'clear' | 'none';
  tooltip?: boolean;
  role?: string;
  label?: string;
  panelStyle?: string;
}

const props = withDefaults(defineProps<MkPopupProps>(), {
  placement: 'sheet',
  mask: 'dim',
  tooltip: false,
  role: 'dialog',
  label: undefined,
  panelStyle: '',
});
const emit = defineEmits<{ (e: 'dismiss'): void }>();

const theme = useTheme();
const noop = () => {};
const maskClass = computed(() => part('popup', 'mask', { dim: props.mask === 'dim' }));
const panelClass = computed(() =>
  part('popup', 'panel', { placement: props.placement, tooltip: props.tooltip })
);
</script>
