<template>
  <view
    :class="rootClass"
    role="img"
    :aria-label="alt || initials || 'Avatar'"
    @tap="handleTap"
  >
    <image
      v-if="showImage"
      :src="src"
      :alt="alt || initials || ''"
      mode="aspectFill"
      :class="`mk-${designId}-avatar__img`"
      @error="handleImageError"
    />
    <text v-else :class="`mk-${designId}-avatar__initials`">
      {{ initials || '?' }}
    </text>
    <view
      v-if="status"
      :class="[`mk-${designId}-avatar__status`, `mk-status-${status}`]"
      aria-hidden="true"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export type MkAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type MkAvatarShape = 'circle' | 'rounded' | 'square';
export type MkAvatarStatus = 'online' | 'offline' | 'busy' | 'away' | '';

export interface MkAvatarProps {
  /** Single avatar SFC template with graceful image-error fallback for uni-app easycom. */
  designId?: string;
  src?: string;
  alt?: string;
  initials?: string;
  size?: MkAvatarSize;
  shape?: MkAvatarShape;
  status?: MkAvatarStatus;
}

const props = withDefaults(defineProps<MkAvatarProps>(), {
  designId: 'solid',
  src: '',
  alt: '',
  initials: '',
  size: 'md',
  shape: 'circle',
  status: '',
});

const emit = defineEmits<{
  (e: 'click'): void;
  (e: 'error'): void;
}>();

const failed = ref(false);

watch(
  () => props.src,
  () => {
    failed.value = false;
  }
);

const showImage = computed(() => Boolean(props.src) && !failed.value);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-avatar__root`,
    `mk-size-${props.size}`,
    `mk-shape-${props.shape}`,
  ].join(' ')
);

function handleImageError() {
  failed.value = true;
  emit('error');
}

function handleTap() {
  emit('click');
}
</script>
