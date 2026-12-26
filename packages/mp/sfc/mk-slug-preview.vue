<template>
  <view
    :class="rootClass"
    data-scope="slug-preview"
    :data-empty="slug ? 'false' : 'true'"
    :data-prefix="prefix"
  >
    <text :class="`mk-${designId}-slug-preview__value`" data-part="value" selectable>
      {{ previewText }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { slugifyMp } from '@monok-ui/mp/slug-utils';

export interface MkSlugPreviewProps {
  /** Zero-blur URL slug preview SFC template for uni-app easycom. */
  designId?: string;
  source: string;
  prefix?: string;
  maxLength?: number;
  placeholder?: string;
}

const props = withDefaults(defineProps<MkSlugPreviewProps>(), {
  designId: 'solid',
  prefix: '/',
  maxLength: 64,
  placeholder: '',
});

const slug = computed(() => slugifyMp(props.source, props.maxLength));

const previewText = computed(() => {
  if (!slug.value) return props.placeholder;
  return `${props.prefix}${slug.value}`;
});

const rootClass = computed(() => `mk-${props.designId}-slug-preview__root`);
</script>
