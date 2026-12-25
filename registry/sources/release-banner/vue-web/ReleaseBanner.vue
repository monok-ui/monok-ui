<script setup lang="ts">
import { computed, ref } from 'vue';

export type ReleaseBannerTone = 'info' | 'accent' | 'warning';

const props = withDefaults(
  defineProps<{
    badge?: string;
    message: string;
    ctaLabel?: string;
    ctaHref?: string;
    tone?: ReleaseBannerTone;
    dismissible?: boolean;
  }>(),
  {
    badge: 'New',
    tone: 'accent',
    dismissible: true,
  }
);

const emit = defineEmits<{
  (e: 'dismiss'): void;
}>();

const dismissed = ref(false);

const safeHref = computed(() => {
  const raw = props.ctaHref?.trim();
  if (!raw) return undefined;
  return /^(https?:\/\/|\/|#)/i.test(raw) ? raw : undefined;
});

function handleDismiss() {
  dismissed.value = true;
  emit('dismiss');
}
</script>

<template>
  <aside
    v-if="!dismissed"
    role="status"
    aria-live="polite"
    class="mk-community-release-banner"
    :data-tone="tone"
  >
    <span class="mk-community-release-banner__badge">{{ badge }}</span>
    <span class="mk-community-release-banner__message">{{ message }}</span>
    <a v-if="ctaLabel && safeHref" class="mk-community-release-banner__cta" :href="safeHref">
      {{ ctaLabel }}
    </a>
    <button
      v-if="dismissible"
      type="button"
      class="mk-community-release-banner__close"
      aria-label="Dismiss announcement"
      @click="handleDismiss"
    >
      ×
    </button>
  </aside>
</template>
