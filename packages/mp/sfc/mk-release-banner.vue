<template>
  <view
    v-if="visible"
    :class="rootClass"
    role="status"
    aria-live="polite"
    data-scope="release-banner"
    :data-tone="tone"
  >
    <view :class="`mk-${designId}-release-banner__content`">
      <text v-if="badge" :class="`mk-${designId}-release-banner__badge`">{{ badge }}</text>
      <text :class="`mk-${designId}-release-banner__title`">{{ title }}</text>
      <text v-if="description" :class="`mk-${designId}-release-banner__description`">
        {{ description }}
      </text>
    </view>

    <view :class="`mk-${designId}-release-banner__actions`">
      <view
        v-if="safeHref && ctaLabel"
        :class="`mk-${designId}-release-banner__cta`"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleNavigate"
      >
        <text>{{ ctaLabel }}</text>
      </view>

      <view
        v-if="dismissible"
        :class="`mk-${designId}-release-banner__dismiss`"
        role="button"
        :aria-label="dismissLabel"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleDismiss"
      >
        <text aria-hidden="true">×</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export type MkReleaseBannerTone = 'info' | 'accent' | 'success' | 'warning';

export interface MkReleaseBannerProps {
  /** Zero-blur release announcement banner SFC template for uni-app easycom. */
  designId?: string;
  badge?: string;
  title: string;
  description?: string;
  tone?: MkReleaseBannerTone;
  ctaLabel?: string;
  href?: string;
  dismissible?: boolean;
  dismissLabel?: string;
}

const props = withDefaults(defineProps<MkReleaseBannerProps>(), {
  designId: 'solid',
  badge: '',
  description: '',
  tone: 'info',
  ctaLabel: '',
  href: '',
  dismissible: true,
  dismissLabel: 'Dismiss release banner',
});

const emit = defineEmits<{
  (e: 'navigate', href: string): void;
  (e: 'dismiss'): void;
}>();

const visible = ref(true);

const safeHref = computed(() => {
  const raw = props.href.trim();
  if (!raw) return '';
  if (raw.startsWith('/') || raw.startsWith('#') || raw.startsWith('./') || raw.startsWith('../')) {
    return raw;
  }
  return /^https?:\/\//i.test(raw) ? raw : '';
});

const rootClass = computed(() =>
  [`mk-${props.designId}-release-banner__root`, `mk-tone-${props.tone}`].join(' ')
);

function handleNavigate() {
  if (!safeHref.value) return;
  emit('navigate', safeHref.value);
}

function handleDismiss() {
  visible.value = false;
  emit('dismiss');
}
</script>
