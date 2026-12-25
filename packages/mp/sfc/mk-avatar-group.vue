<template>
  <view :class="rootClass" role="group">
    <view
      v-for="(item, index) in visibleItems"
      :key="item.id"
      :class="`mk-${designId}-avatar-group__item`"
      :style="getItemStyle(index)"
      @tap="handleSelect(item, index)"
    >
      <image
        v-if="item.src"
        :src="item.src"
        :alt="item.alt || item.initials || ''"
        mode="aspectFill"
        :class="`mk-${designId}-avatar-group__img`"
      />
      <text v-else :class="`mk-${designId}-avatar-group__initials`">
        {{ item.initials || '?' }}
      </text>
    </view>

    <view
      v-if="overflowCount > 0"
      :class="`mk-${designId}-avatar-group__item mk-${designId}-avatar-group__overflow`"
      :style="getItemStyle(visibleItems.length)"
      @tap="handleOverflow"
    >
      <text :class="`mk-${designId}-avatar-group__initials`">+{{ overflowCount }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkAvatarGroupItem {
  id: string;
  src?: string;
  alt?: string;
  initials?: string;
}

export interface MkAvatarGroupProps {
  designId?: string;
  items: MkAvatarGroupItem[];
  /** Maximum avatars shown before collapsing into a `+N` pill. */
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  /** Overlap stacking direction (inspired by TDesign Mobile `t-avatar-group`). */
  cascading?: 'left' | 'right';
}

const props = withDefaults(defineProps<MkAvatarGroupProps>(), {
  designId: 'solid',
  max: 4,
  size: 'md',
  cascading: 'right',
});

const emit = defineEmits<{
  (e: 'select', item: MkAvatarGroupItem, index: number): void;
  (e: 'overflow', hiddenCount: number): void;
}>();

const safeMax = computed(() => Math.max(1, Math.trunc(props.max)));
const visibleItems = computed(() => props.items.slice(0, safeMax.value));
const overflowCount = computed(() => Math.max(0, props.items.length - safeMax.value));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-avatar-group__root`,
    `mk-size-${props.size}`,
    `mk-cascade-${props.cascading}`,
  ].join(' ')
);

function getItemStyle(index: number) {
  const total = visibleItems.value.length + (overflowCount.value > 0 ? 1 : 0);
  const zIndex = props.cascading === 'left' ? total - index : index + 1;
  return { zIndex };
}

function handleSelect(item: MkAvatarGroupItem, index: number) {
  emit('select', item, index);
}

function handleOverflow() {
  emit('overflow', overflowCount.value);
}
</script>
