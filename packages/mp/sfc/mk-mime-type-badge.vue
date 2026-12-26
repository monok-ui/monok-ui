<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="mime-type-badge"
    :data-valid="parsed !== null ? 'true' : 'false'"
    :data-safe-inline="parsed?.isSafeInline ? 'true' : 'false'"
    :data-essence="parsed?.essence"
  >
    <text :class="`mk-${designId}-mime-type-badge__essence`" data-part="essence">
      {{ parsed ? parsed.essence : 'invalid/mime' }}
    </text>
    <text
      v-if="parsed?.charset"
      :class="`mk-${designId}-mime-type-badge__charset`"
      data-part="charset"
    >
      {{ parsed.charset }}
    </text>
    <text
      v-if="parsed"
      :class="`mk-${designId}-mime-type-badge__safety`"
      data-part="safety"
    >
      {{ parsed.isSafeInline ? 'Inline safe' : 'Download only' }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parseMpMimeType } from '@monok-ui/mp/mime-type';

export interface MkMimeTypeBadgeProps {
  /** Zero-blur RFC 9110 Media Type (MIME) & active-content safety badge SFC template for uni-app easycom. */
  designId?: string;
  mimeType?: string;
}

const props = withDefaults(defineProps<MkMimeTypeBadgeProps>(), {
  designId: 'solid',
  mimeType: '',
});

const parsed = computed(() => parseMpMimeType(props.mimeType));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-mime-type-badge__root`,
    !parsed.value ? 'mk-invalid' : parsed.value.isSafeInline ? 'mk-safe' : 'mk-unsafe',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
