<template>
  <view
    :class="rootClass"
    role="navigation"
    :aria-label="label || 'Primary navigation'"
    data-scope="navigation-rail"
    :data-mode="mode"
  >
    <view
      v-if="showToggle && mode !== 'compact'"
      :class="`mk-${designId}-navigation-rail__toggle`"
      role="button"
      :aria-expanded="String(mode === 'expanded')"
      :aria-label="mode === 'expanded' ? collapseLabel : expandLabel"
      :hover-class="'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleToggle"
    >
      <text aria-hidden="true">{{ mode === 'expanded' ? '‹' : '›' }}</text>
    </view>

    <view :class="`mk-${designId}-navigation-rail__items`" role="list">
      <view
        v-for="item in items"
        :key="item.id"
        :class="itemClass(item)"
        role="listitem"
        :aria-current="item.id === activeId ? 'page' : undefined"
        :aria-disabled="item.disabled ? 'true' : undefined"
        :data-active="String(item.id === activeId)"
        :hover-class="item.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleSelect(item)"
      >
        <text v-if="item.icon" :class="`mk-${designId}-navigation-rail__icon`" aria-hidden="true">
          {{ item.icon }}
        </text>
        <text
          v-if="mode !== 'medium' || !item.icon"
          :class="`mk-${designId}-navigation-rail__label`"
        >
          {{ item.label }}
        </text>
        <text
          v-if="item.badge !== undefined && item.badge !== null && String(item.badge).length > 0"
          :class="`mk-${designId}-navigation-rail__badge`"
        >
          {{ item.badge }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkNavigationRailMode = 'compact' | 'medium' | 'expanded';

export interface MkNavigationRailItem {
  id: string;
  label: string;
  icon?: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface MkNavigationRailProps {
  /** Adaptive compact/medium/expanded NavigationRail SFC template for uni-app easycom. */
  designId?: string;
  items: MkNavigationRailItem[];
  activeId?: string;
  mode?: MkNavigationRailMode;
  label?: string;
  showToggle?: boolean;
  expandLabel?: string;
  collapseLabel?: string;
}

const props = withDefaults(defineProps<MkNavigationRailProps>(), {
  designId: 'solid',
  activeId: '',
  mode: 'medium',
  label: '',
  showToggle: true,
  expandLabel: 'Expand navigation',
  collapseLabel: 'Collapse navigation',
});

const emit = defineEmits<{
  (e: 'select', id: string, item: MkNavigationRailItem): void;
  (e: 'toggle-mode', nextMode: MkNavigationRailMode): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-navigation-rail__root`, `mk-mode-${props.mode}`].join(' ')
);

function itemClass(item: MkNavigationRailItem): string {
  return [
    `mk-${props.designId}-navigation-rail__item`,
    item.id === props.activeId ? 'mk-nav-active' : '',
    item.disabled ? 'mk-nav-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleSelect(item: MkNavigationRailItem) {
  if (item.disabled) return;
  emit('select', item.id, item);
}

function handleToggle() {
  const next: MkNavigationRailMode = props.mode === 'expanded' ? 'medium' : 'expanded';
  emit('toggle-mode', next);
}
</script>
