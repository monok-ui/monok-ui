<template>
  <view
    :class="part('avatar', 'root', { size, shape })"
    role="img"
    :aria-label="alt || name || initials || 'Avatar'"
    @tap="emit('click')"
  >
    <image
      v-if="showImage"
      :src="src"
      :class="part('avatar', 'image')"
      mode="aspectFill"
      @error="onError"
    />
    <text v-else :class="part('avatar', 'fallback')">{{ displayInitials }}</text>
    <view
      v-if="status"
      :class="part('avatar', 'status', { status })"
      aria-hidden="true"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();

export interface MkAvatarProps {
  /** Image source URL. */
  src?: string;
  /** Accessible image description. */
  alt?: string;
  /** Full name used to compute fallback initials. */
  name?: string;
  /** Explicit fallback initials. */
  initials?: string;
  /** Visual size preset. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Outer shape of the avatar. */
  shape?: 'circle' | 'rounded';
  /** Optional presence dot. */
  status?: 'online' | 'offline' | 'busy' | 'away' | '';
}

const props = withDefaults(defineProps<MkAvatarProps>(), {
  src: '',
  alt: '',
  name: '',
  initials: '',
  size: 'md',
  shape: 'circle',
  status: '',
});

const emit = defineEmits<{
  /** The avatar was tapped. */
  (e: 'click'): void;
  /** The image failed to load. The initials take its place. */
  (e: 'error'): void
}>();

const failed = ref(false);
watch(() => props.src, () => {
  failed.value = false;
});

const showImage = computed(() => Boolean(props.src) && !failed.value);
const displayInitials = computed(() => {
  if (props.initials) return props.initials;
  const parts = props.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
});

function onError() {
  failed.value = true;
  emit('error');
}
</script>
