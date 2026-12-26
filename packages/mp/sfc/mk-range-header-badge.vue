<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="range-header-badge"
    :data-valid="resolved !== null ? 'true' : 'false'"
    :data-length="resolved?.length"
  >
    <text :class="`mk-${designId}-range-header-badge__range`" data-part="range">
      {{ resolved ? resolved.contentRange : 'Invalid range' }}
    </text>
    <text
      v-if="resolved && showLength"
      :class="`mk-${designId}-range-header-badge__length`"
      data-part="length"
    >
      {{ resolved.length }} B
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parseMpByteRangeHeader } from '@monok-ui/mp/range-header';

export interface MkRangeHeaderBadgeProps {
  /** Zero-blur RFC 9110 §14.1.2 byte Range header badge SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  totalLength?: number;
  showLength?: boolean;
}

const props = withDefaults(defineProps<MkRangeHeaderBadgeProps>(), {
  designId: 'solid',
  header: '',
  totalLength: 0,
  showLength: true,
});

const resolved = computed(() => parseMpByteRangeHeader(props.header, props.totalLength));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-range-header-badge__root`,
    resolved.value ? 'mk-valid' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
