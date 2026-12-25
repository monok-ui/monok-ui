<template>
  <view :class="`mk-${designId}-empty__root`" role="status">
    <view :class="`mk-${designId}-empty__visual`" aria-hidden="true">
      <slot name="icon">
        <text :class="`mk-${designId}-empty__glyph`">{{ icon }}</text>
      </slot>
    </view>

    <text v-if="title" :class="`mk-${designId}-empty__title`">{{ title }}</text>
    <text v-if="description" :class="`mk-${designId}-empty__description`">{{ description }}</text>

    <view v-if="$slots.default" :class="`mk-${designId}-empty__actions`">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
export interface MkEmptyProps {
  /** Empty state placeholder SFC template for uni-app easycom. */
  designId?: string;
  icon?: string;
  title?: string;
  description?: string;
}

withDefaults(defineProps<MkEmptyProps>(), {
  designId: 'solid',
  icon: '○',
  title: 'Nothing here yet',
  description: '',
});
</script>
