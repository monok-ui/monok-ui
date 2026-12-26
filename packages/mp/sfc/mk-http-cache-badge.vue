<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="http-cache-badge"
    :data-cacheable="cacheable ? 'true' : 'false'"
    :data-max-age="maxAge !== null ? maxAge : undefined"
    :data-valid="isValid ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-http-cache-badge__label`" data-part="label">
      {{ statusLabel }}
    </text>
    <text
      v-if="filename"
      :class="`mk-${designId}-http-cache-badge__filename`"
      data-part="filename"
    >
      {{ filename }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  isValidMpHttpHeaderValue,
  parseMpCacheControlMaxAge,
  parseMpContentDispositionFilename,
} from '@monok-ui/mp/http-header';

export interface MkHttpCacheBadgeProps {
  /** Zero-blur RFC 9110 Cache-Control & Content-Disposition badge SFC template for uni-app easycom. */
  designId?: string;
  cacheControl?: string;
  contentDisposition?: string;
}

const props = withDefaults(defineProps<MkHttpCacheBadgeProps>(), {
  designId: 'solid',
  cacheControl: '',
  contentDisposition: '',
});

const isValid = computed(() => isValidMpHttpHeaderValue(props.cacheControl));
const maxAge = computed(() => parseMpCacheControlMaxAge(props.cacheControl));
const cacheable = computed(() => maxAge.value !== null && maxAge.value > 0);
const filename = computed(() =>
  props.contentDisposition ? parseMpContentDispositionFilename(props.contentDisposition) : null
);

const hasNoStore = computed(() =>
  isValid.value &&
  props.cacheControl
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .includes('no-store')
);

const statusLabel = computed(() => {
  if (!isValid.value) return 'Invalid header';
  if (hasNoStore.value) return 'No store';
  if (maxAge.value === null) return 'No max-age';
  if (maxAge.value === 0) return 'Revalidate';
  return `max-age=${maxAge.value}s`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-http-cache-badge__root`,
    !isValid.value ? 'mk-invalid' : cacheable.value ? 'mk-cacheable' : 'mk-uncached',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
