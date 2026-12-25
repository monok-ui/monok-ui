<template>
  <view :class="rootClass" role="list">
    <view v-if="title" :class="`mk-${designId}-descriptions__title`">
      <text>{{ title }}</text>
    </view>

    <view :class="`mk-${designId}-descriptions__grid`">
      <view
        v-for="item in items"
        :key="item.key || item.label"
        :class="`mk-${designId}-descriptions__item`"
        role="listitem"
        @tap="handleSelect(item)"
      >
        <text :class="`mk-${designId}-descriptions__label`">{{ item.label }}</text>
        <text :class="`mk-${designId}-descriptions__value`">{{ item.value }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkDescriptionItem {
  key?: string;
  label: string;
  value: string;
}

export interface MkDescriptionsProps {
  /** Key-value description list SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  items: MkDescriptionItem[];
  bordered?: boolean;
  layout?: 'horizontal' | 'vertical';
}

const props = withDefaults(defineProps<MkDescriptionsProps>(), {
  designId: 'solid',
  title: '',
  bordered: true,
  layout: 'horizontal',
});

const emit = defineEmits<{
  (e: 'select', item: MkDescriptionItem): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-descriptions__root`,
    `mk-layout-${props.layout}`,
    props.bordered ? 'mk-descriptions-bordered' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSelect(item: MkDescriptionItem) {
  emit('select', item);
}
</script>
