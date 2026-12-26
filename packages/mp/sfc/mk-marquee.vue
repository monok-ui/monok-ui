<template>
  <view
    :class="rootClass"
    role="region"
    :aria-label="label"
    data-scope="marquee"
    :data-state="stateLabel"
    :data-paused="String(snapshot.isPaused)"
    :data-reverse="String(snapshot.reverse)"
    @mouseenter="model.hoverEnter()"
    @mouseleave="model.hoverLeave()"
  >
    <view
      :class="`mk-${designId}-marquee__track`"
      :data-state="stateLabel"
      :data-reverse="String(snapshot.reverse)"
      :style="trackStyle"
    >
      <slot />
    </view>

    <view
      v-if="showToggle"
      :class="`mk-${designId}-marquee__toggle`"
      role="button"
      :aria-pressed="String(snapshot.isPaused)"
      :aria-label="snapshot.isPaused ? playLabel : pauseLabel"
      :hover-class="'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleToggle"
    >
      <text>{{ snapshot.isPaused ? playLabel : pauseLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpMarqueeModel,
  type MpMarqueeDirection,
  type MpMarqueeSnapshot,
} from '@monok-ui/mp/marquee';

export interface MkMarqueeProps {
  /** Zero-DOM continuous marquee SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  paused?: boolean;
  pauseOnHover?: boolean;
  reverse?: boolean;
  direction?: MpMarqueeDirection;
  speedPxPerSec?: number;
  repeatCount?: number;
  reducedMotion?: boolean;
  showToggle?: boolean;
  playLabel?: string;
  pauseLabel?: string;
}

const props = withDefaults(defineProps<MkMarqueeProps>(), {
  designId: 'solid',
  label: 'Marquee',
  paused: false,
  pauseOnHover: true,
  reverse: false,
  direction: 'start',
  speedPxPerSec: 48,
  repeatCount: 2,
  reducedMotion: false,
  showToggle: true,
  playLabel: 'Play',
  pauseLabel: 'Pause',
});

const emit = defineEmits<{
  (e: 'pause-change', paused: boolean): void;
}>();

const model = createMpMarqueeModel({
  defaultPaused: props.paused,
  pauseOnHover: props.pauseOnHover,
  reverse: props.reverse,
  direction: props.direction,
  speedPxPerSec: props.speedPxPerSec,
  repeatCount: props.repeatCount,
  reducedMotion: props.reducedMotion,
  onPauseChange: (paused) => emit('pause-change', paused),
});

const snapshot = ref<MpMarqueeSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.paused,
  (next) => {
    if (next) model.pause();
    else model.play();
  }
);

watch(
  () => props.pauseOnHover,
  (next) => {
    model.setPauseOnHover(Boolean(next));
  }
);

watch(
  () => props.reverse,
  (next) => {
    model.setReverse(Boolean(next));
  }
);

watch(
  () => props.reducedMotion,
  (next) => {
    model.setReducedMotion(Boolean(next));
  }
);

watch(
  () => props.direction,
  (next) => {
    model.setDirection(next);
  }
);

watch(
  () => props.speedPxPerSec,
  (next) => {
    model.setSpeedPxPerSec(next);
  }
);

watch(
  () => props.repeatCount,
  (next) => {
    model.setRepeatCount(next);
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const stateLabel = computed(() =>
  snapshot.value.isEffectivelyRunning ? 'running' : 'paused'
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-marquee__root`,
    `mk-state-${stateLabel.value}`,
    snapshot.value.reverse ? 'mk-reverse' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const trackStyle = computed(() => ({
  animationPlayState: stateLabel.value,
  animationDirection: snapshot.value.reverse ? 'reverse' : 'normal',
}));

function handleToggle() {
  model.toggle();
}

defineExpose({
  play: () => model.play(),
  pause: () => model.pause(),
  toggle: () => model.toggle(),
});
</script>
