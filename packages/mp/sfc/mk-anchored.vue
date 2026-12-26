<template>
  <view :id="anchorId" class="mk-anchor" style="display: inline-block" @tap="onTap" @longpress="emit('hold')">
    <slot name="trigger" />
  </view>
  <mk-popup
    :open="open"
    placement="anchored"
    :mask="tooltip ? 'none' : 'clear'"
    :tooltip="tooltip"
    :role="tooltip ? 'tooltip' : 'dialog'"
    :label="label"
    :panel-style="style"
    @dismiss="emit('dismiss')"
  >
    <view :id="panelId"><slot /></view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue';
import { computeFloatingPosition, type FloatingAlign, type FloatingSide } from '@monok-ui/core/positioner';
import MkPopup from './mk-popup.vue';

/** Building block of popover and tooltip: a panel placed next to its trigger. */
export interface MkAnchoredProps {
  open: boolean;
  side?: FloatingSide;
  align?: FloatingAlign;
  tooltip?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkAnchoredProps>(), {
  side: 'bottom',
  align: 'start',
  tooltip: false,
  label: undefined,
});
const emit = defineEmits<{ (e: 'press'): void; (e: 'hold'): void; (e: 'dismiss'): void }>();

const instance = getCurrentInstance();
const uid = `mk-a${instance?.uid ?? 0}`;
const anchorId = `${uid}-anchor`;
const panelId = `${uid}-panel`;
const position = ref<{ x: number; y: number } | null>(null);
// Invisible until measured, so the panel never flashes in the corner.
const style = computed(() =>
  position.value ? `left:${position.value.x}px;top:${position.value.y}px` : 'left:0;top:0;opacity:0'
);

type Rect = { left: number; top: number; width: number; height: number };

function place(attempt = 0): void {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${anchorId}`)
    .boundingClientRect()
    .select(`#${panelId}`)
    .boundingClientRect()
    .exec((result: Array<Rect | null>) => {
      const [anchor, content] = result;
      if (!props.open || !anchor) return;
      if (!content || content.width === 0) {
        if (attempt < 5) setTimeout(() => place(attempt + 1), 30);
        return;
      }
      const { windowWidth, windowHeight } = uni.getSystemInfoSync();
      const frame = props.tooltip ? { x: 20, y: 14 } : { x: 12, y: 12 };
      const { x, y } = computeFloatingPosition({
        anchor: { x: anchor.left, y: anchor.top, width: anchor.width, height: anchor.height },
        floating: { width: content.width + frame.x, height: content.height + frame.y },
        viewport: { width: windowWidth, height: windowHeight },
        side: props.side,
        align: props.align,
        sideOffset: 8,
      });
      position.value = { x: Math.round(x), y: Math.round(y) };
    });
}

watch(
  () => props.open,
  (open) => {
    position.value = null;
    if (open) void nextTick(() => place());
  },
  { immediate: true }
);

const onTap = () => emit('press');
</script>
