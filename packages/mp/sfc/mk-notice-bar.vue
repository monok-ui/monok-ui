<template>
  <view
    v-if="visible"
    :class="rootClass"
    role="status"
    :hover-class="linkable ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <view v-if="$slots.prefix || icon" :class="`mk-${designId}-notice-bar__prefix`">
      <slot name="prefix">
        <text>{{ icon }}</text>
      </slot>
    </view>

    <view :class="wrap ? `mk-${designId}-notice-bar__content mk-wrap` : `mk-${designId}-notice-bar__content`">
      <slot>
        <text :class="marquee ? `mk-${designId}-notice-bar__marquee` : `mk-${designId}-notice-bar__text`">
          {{ text }}
        </text>
      </slot>
    </view>

    <view
      v-if="closeable"
      :class="`mk-${designId}-notice-bar__action`"
      role="button"
      aria-label="Dismiss notice"
      @tap.stop="handleClose"
    >
      <text>×</text>
    </view>
    <view v-else-if="linkable" :class="`mk-${designId}-notice-bar__action`" aria-hidden="true">
      <text>›</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export type MkNoticeBarTone = 'info' | 'warning' | 'success' | 'danger';

export interface MkNoticeBarProps {
  designId?: string;
  text?: string;
  icon?: string;
  tone?: MkNoticeBarTone;
  wrap?: boolean;
  marquee?: boolean;
  closeable?: boolean;
  linkable?: boolean;
}

const props = withDefaults(defineProps<MkNoticeBarProps>(), {
  designId: 'solid',
  text: '',
  icon: '',
  tone: 'info',
  wrap: false,
  marquee: false,
  closeable: false,
  linkable: false,
});

const emit = defineEmits<{
  (e: 'click', event: unknown): void;
  (e: 'close'): void;
}>();

const visible = ref(true);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-notice-bar__root`,
    `mk-tone-${props.tone}`,
    props.wrap ? 'mk-notice-wrap' : '',
    props.marquee ? 'mk-notice-marquee' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap(event: unknown) {
  emit('click', event);
}

function handleClose() {
  visible.value = false;
  emit('close');
}
</script>
