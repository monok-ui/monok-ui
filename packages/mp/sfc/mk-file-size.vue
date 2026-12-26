<template>
  <text
    :class="rootClass"
    data-scope="file-size"
    :data-standard="standard"
    :data-decimals="String(decimals)"
  >
    {{ formattedText }}
  </text>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatMpBytes, type MpByteStandard } from '@monok-ui/mp/byte-format';

export interface MkFileSizeProps {
  /** Zero-blur tabular byte-size display SFC template for uni-app easycom. */
  designId?: string;
  bytes: number;
  standard?: MpByteStandard;
  decimals?: number;
  fallback?: string;
}

const props = withDefaults(defineProps<MkFileSizeProps>(), {
  designId: 'solid',
  standard: 'iec',
  decimals: 1,
  fallback: '—',
});

const formattedText = computed(() =>
  formatMpBytes(props.bytes, {
    standard: props.standard,
    decimals: props.decimals,
    fallback: props.fallback,
  })
);

const rootClass = computed(() => `mk-${props.designId}-file-size__root`);
</script>
