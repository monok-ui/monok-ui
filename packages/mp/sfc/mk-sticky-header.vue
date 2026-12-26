<template>
  <view
    :class="rootClass"
    role="banner"
    data-scope="sticky-header"
    :data-elevated="String(snapshot.elevated)"
    :data-state="snapshot.elevated ? 'elevated' : 'resting'"
    :data-enter-px="String(snapshot.enterPx)"
    :data-exit-px="String(snapshot.exitPx)"
  >
    <view :class="`mk-${designId}-sticky-header__inner`">
      <slot>
        <text v-if="title" :class="`mk-${designId}-sticky-header__title`">{{ title }}</text>
      </slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpStickyHeaderModel,
  type MpStickyHeaderSnapshot,
} from '@monok-ui/mp/sticky-header';

export interface MkStickyHeaderProps {
  /** Zero-blur sticky header with asymmetric scroll hysteresis for uni-app easycom. */
  designId?: string;
  title?: string;
  scrollTop?: number;
  enterPx?: number;
  exitPx?: number;
}

const props = withDefaults(defineProps<MkStickyHeaderProps>(), {
  designId: 'solid',
  title: '',
  scrollTop: 0,
  enterPx: 16,
  exitPx: 8,
});

const emit = defineEmits<{
  (e: 'elevatedChange', elevated: boolean): void;
}>();

const model = createMpStickyHeaderModel({
  defaultScrollTop: props.scrollTop,
  enterPx: props.enterPx,
  exitPx: props.exitPx,
  onElevatedChange: (elevated) => emit('elevatedChange', elevated),
});

const snapshot = ref<MpStickyHeaderSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.scrollTop,
  (nextTop) => {
    model.setScrollTop(nextTop);
  }
);

watch(
  () => [props.enterPx, props.exitPx] as const,
  ([enterPx, exitPx]) => {
    model.setThresholds(enterPx, exitPx);
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-sticky-header__root`,
    snapshot.value.elevated ? 'mk-elevated' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

defineExpose({
  setScrollTop: (next: number) => model.setScrollTop(next),
  setThresholds: (enterPx: number, exitPx: number) => model.setThresholds(enterPx, exitPx),
  reset: () => model.reset(),
});
</script>
