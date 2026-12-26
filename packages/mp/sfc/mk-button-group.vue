<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label"
    :aria-orientation="snap.orientation"
    :aria-disabled="snap.disabled ? 'true' : undefined"
    data-scope="button-group"
    :data-orientation="snap.orientation"
    :data-attached="snap.attached ? 'true' : 'false'"
    :data-disabled="snap.disabled ? 'true' : 'false'"
    :data-min-target-px="snap.minTargetPx"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpButtonGroupModel,
  type MpButtonGroupOrientation,
  type MpButtonGroupSnapshot,
} from '@monok-ui/mp/button-group';

export interface MkButtonGroupProps {
  /** Zero-blur WCAG 2.2 (>=24px target) ButtonGroup SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  orientation?: MpButtonGroupOrientation;
  attached?: boolean;
  disabled?: boolean;
  itemCount?: number;
  minTargetPx?: number;
  activeIndex?: number;
}

const props = withDefaults(defineProps<MkButtonGroupProps>(), {
  designId: 'solid',
  label: undefined,
  orientation: 'horizontal',
  attached: true,
  disabled: false,
  itemCount: 0,
  minTargetPx: 32,
  activeIndex: undefined,
});

const model = createMpButtonGroupModel({
  orientation: props.orientation,
  attached: props.attached,
  disabled: props.disabled,
  itemCount: props.itemCount,
  minTargetPx: props.minTargetPx,
  activeIndex: props.activeIndex,
});

const snap = ref<MpButtonGroupSnapshot>(model.getSnapshot());
const unsub = model.subscribe((next) => {
  snap.value = next;
});

onBeforeUnmount(() => {
  unsub();
});

watch(
  () => [props.orientation, props.attached, props.disabled, props.itemCount, props.minTargetPx] as const,
  ([orientation, attached, disabled, itemCount, minTargetPx]) => {
    model.setConfig({ orientation, attached, disabled, itemCount, minTargetPx });
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-button-group__root`,
    `mk-orientation-${snap.value.orientation}`,
    snap.value.attached ? 'mk-attached' : 'mk-detached',
    snap.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
