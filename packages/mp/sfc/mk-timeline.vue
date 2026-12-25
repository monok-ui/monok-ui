<template>
  <view :class="rootClass" role="list">
    <view
      v-for="(item, index) in items"
      :key="item.id"
      :class="itemClass(item, index)"
      role="listitem"
      @tap="handleTap(item, index)"
    >
      <view :class="`mk-${designId}-timeline__rail`">
        <view :class="dotClass(item)" aria-hidden="true">
          <text v-if="item.icon" :class="`mk-${designId}-timeline__icon`">{{ item.icon }}</text>
        </view>
        <view
          v-if="index < items.length - 1"
          :class="`mk-${designId}-timeline__line`"
          aria-hidden="true"
        />
      </view>

      <view :class="`mk-${designId}-timeline__body`">
        <view :class="`mk-${designId}-timeline__header`">
          <text :class="`mk-${designId}-timeline__title`">{{ item.title }}</text>
          <text v-if="item.time" :class="`mk-${designId}-timeline__time`">{{ item.time }}</text>
        </view>
        <text v-if="item.description" :class="`mk-${designId}-timeline__description`">
          {{ item.description }}
        </text>
        <slot name="item" :item="item" :index="index" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkTimelineTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';

export interface MkTimelineItem {
  id: string;
  title: string;
  description?: string;
  time?: string;
  tone?: MkTimelineTone;
  icon?: string;
  pending?: boolean;
}

export interface MkTimelineProps {
  /** Vertical event timeline SFC template for uni-app easycom. */
  designId?: string;
  items: MkTimelineItem[];
  reverse?: boolean;
}

const props = withDefaults(defineProps<MkTimelineProps>(), {
  designId: 'solid',
  reverse: false,
});

const emit = defineEmits<{
  (e: 'select', item: MkTimelineItem, index: number): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-timeline__root`, props.reverse ? 'mk-timeline-reverse' : '']
    .filter(Boolean)
    .join(' ')
);

function itemClass(item: MkTimelineItem, index: number): string {
  return [
    `mk-${props.designId}-timeline__item`,
    index === props.items.length - 1 ? 'mk-timeline-last' : '',
    item.pending ? 'mk-timeline-pending' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function dotClass(item: MkTimelineItem): string {
  return [
    `mk-${props.designId}-timeline__dot`,
    `mk-tone-${item.tone ?? 'default'}`,
    item.pending ? 'mk-dot-pending' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleTap(item: MkTimelineItem, index: number) {
  emit('select', item, index);
}
</script>
