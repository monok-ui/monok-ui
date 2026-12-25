<template>
  <view v-if="visible" :class="rootClass" :role="tone === 'danger' || tone === 'warning' ? 'alert' : 'status'">
    <view :class="`mk-${designId}-banner__body`">
      <text v-if="title" :class="`mk-${designId}-banner__title`">{{ title }}</text>
      <slot>
        <text v-if="description" :class="`mk-${designId}-banner__description`">{{ description }}</text>
      </slot>
    </view>

    <view v-if="$slots.action || actionLabel" :class="`mk-${designId}-banner__actions`">
      <slot name="action">
        <view
          v-if="actionLabel"
          :class="`mk-${designId}-banner__action`"
          role="button"
          hover-class="mk-pressed"
          :hover-start-time="0"
          :hover-stay-time="90"
          @tap.stop="handleAction"
        >
          <text>{{ actionLabel }}</text>
        </view>
      </slot>
    </view>

    <view
      v-if="closable"
      :class="`mk-${designId}-banner__close`"
      role="button"
      aria-label="Dismiss banner"
      @tap.stop="handleClose"
    >
      <text>×</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export type MkBannerTone = 'info' | 'accent' | 'success' | 'warning' | 'danger';

export interface MkBannerProps {
  /** Prominent section banner SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  description?: string;
  tone?: MkBannerTone;
  actionLabel?: string;
  closable?: boolean;
}

const props = withDefaults(defineProps<MkBannerProps>(), {
  designId: 'solid',
  title: '',
  description: '',
  tone: 'info',
  actionLabel: '',
  closable: false,
});

const emit = defineEmits<{
  (e: 'action'): void;
  (e: 'close'): void;
}>();

const visible = ref(true);

const rootClass = computed(() =>
  [`mk-${props.designId}-banner__root`, `mk-tone-${props.tone}`].join(' ')
);

function handleAction() {
  emit('action');
}

function handleClose() {
  visible.value = false;
  emit('close');
}
</script>
