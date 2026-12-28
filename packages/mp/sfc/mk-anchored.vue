<template>
  <view
    :id="anchorId"
    class="mk-anchor"
    :style="block ? 'display: block' : 'display: inline-block'"
    @tap="onTap"
    @longpress="onHold"
    @touchstart="onTouch"
    @touchend="onRelease"
  >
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
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { computeFloatingPosition, type FloatingAlign, type FloatingSide } from '@monok-ui/core/positioner';
import MkPopup from './mk-popup.vue';

/** Building block of popover, tooltip and context menu: a panel placed next to its trigger. */
export interface MkAnchoredProps {
  open: boolean;
  side?: FloatingSide;
  align?: FloatingAlign;
  tooltip?: boolean;
  label?: string;
  /** The trigger fills the width, like a row of a list. */
  block?: boolean;
  /** Places the panel at the finger instead of next to the trigger. */
  atTouch?: boolean;
  /** The panel is placed again when this changes, for content of another size. */
  contentKey?: string;
}

const props = withDefaults(defineProps<MkAnchoredProps>(), {
  side: 'bottom',
  align: 'start',
  tooltip: false,
  label: undefined,
  block: false,
  atTouch: false,
  contentKey: '',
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

let touched: { clientX: number; clientY: number } | null = null;
const onTouch = (event: TouchEvent) => {
  const touch = event.touches[0];
  touched = touch ? { clientX: touch.clientX, clientY: touch.clientY } : null;
};

type Rect = { left: number; top: number; width: number; height: number };

/** Counts up each time the panel has to be placed anew, so that an older measurement is ignored. */
let placing = 0;

/** Places the panel once it is rendered, unless it closes or changes before that. */
function schedule(): void {
  const turn = (placing += 1);
  void nextTick(() => place(turn));
}

function place(turn: number, attempt = 0): void {
  if (turn !== placing || !props.open) return;
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${anchorId}`)
    .boundingClientRect()
    .select(`#${panelId}`)
    .boundingClientRect()
    .exec((result: Array<Rect | null>) => {
      const [anchor, content] = result;
      if (turn !== placing || !props.open || !anchor) return;
      if (!content || content.width === 0) {
        if (attempt < 5) setTimeout(() => place(turn, attempt + 1), 30);
        return;
      }
      const { windowWidth, windowHeight } = uni.getSystemInfoSync();
      const frame = props.tooltip ? { x: 20, y: 14 } : { x: 12, y: 12 };
      const { x, y } = computeFloatingPosition({
        anchor:
          props.atTouch && touched
            ? { x: touched.clientX, y: touched.clientY, width: 0, height: 0 }
            : { x: anchor.left, y: anchor.top, width: anchor.width, height: anchor.height },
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
    if (open) return schedule();
    placing += 1;
    touched = null;
  },
  { immediate: true }
);

watch(
  () => props.contentKey,
  () => {
    if (props.open) schedule();
  }
);
onBeforeUnmount(() => {
  placing += 1;
});

const onTap = () => emit('press');
let held = false;
const onHold = () => {
  held = true;
  emit('hold');
};
/** Without this, a browser counts lifting the finger as a tap on what has just opened. */
const onRelease = (event: TouchEvent) => {
  if (held && props.open) event.preventDefault?.();
  held = false;
};
</script>
