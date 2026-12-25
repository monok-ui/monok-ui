<template>
  <view :class="rootClass" data-scope="data-list" role="list">
    <view v-if="title" :class="`mk-${designId}-data-list__title`">
      <text>{{ title }}</text>
    </view>

    <view :class="`mk-${designId}-data-list__rows`">
      <view
        v-for="item in items"
        :key="item.key || item.label"
        :class="`mk-${designId}-data-list__item`"
        role="listitem"
        @tap="handleSelect(item)"
      >
        <text :class="`mk-${designId}-data-list__label`">{{ item.label }}</text>
        <text
          :class="[
            `mk-${designId}-data-list__value`,
            item.mono ? 'mk-value-mono' : '',
          ]"
        >
          {{ item.value }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkDataListItem {
  key?: string;
  label: string;
  value: string;
  mono?: boolean;
}

export interface MkDataListProps {
  /** Key-value DataList SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  items: MkDataListItem[];
  orientation?: 'horizontal' | 'vertical';
  bordered?: boolean;
}

const props = withDefaults(defineProps<MkDataListProps>(), {
  designId: 'solid',
  title: '',
  orientation: 'horizontal',
  bordered: true,
});

const emit = defineEmits<{
  (e: 'select', item: MkDataListItem): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-data-list__root`,
    `mk-orientation-${props.orientation}`,
    props.bordered ? 'mk-data-list-bordered' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSelect(item: MkDataListItem) {
  emit('select', item);
}
</script>
