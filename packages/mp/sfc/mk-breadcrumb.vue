<template>
  <view :class="part('breadcrumb', 'root')" role="navigation" :aria-label="ariaLabel || theme.messages.breadcrumbLabel">
    <view :class="part('breadcrumb', 'list')" role="list">
      <view v-for="(entry, index) in entries" :key="entry.id" :class="part('breadcrumb', 'item')" role="listitem">
        <view v-if="index > 0" :class="part('breadcrumb', 'separator')" aria-hidden="true">
          <view :class="part('menu', 'chevron')" />
        </view>
        <view
          v-if="entry.kind === 'ellipsis'"
          :class="part('breadcrumb', 'ellipsis')"
          hover-class="mk-pressed"
          role="button"
          :aria-label="entry.label"
          @tap="expanded = true"
        >
          …
        </view>
        <text v-else-if="entry.isCurrent" :class="part('breadcrumb', 'current')" aria-current="page">{{ entry.label }}</text>
        <view
          v-else-if="entry.leads"
          :class="part('breadcrumb', 'link')"
          hover-class="mk-pressed"
          role="link"
          @tap="onSelect(Number(entry.id))"
        >
          {{ entry.label }}
        </view>
        <text v-else :class="part('breadcrumb', 'text')">{{ entry.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { computeBreadcrumbItems } from '@monok-ui/core/breadcrumbs';
import { formatMessage, formatNumber } from '@monok-ui/core/i18n';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkBreadcrumbItem {
  /** Text displayed for this step in the path. */
  label: string;
  /** Page the entry leads to. With it, or with `onClick`, the entry can be pressed. */
  href?: string;
  /** Called when the entry is tapped, before `select`. The last entry cannot be tapped. */
  onClick?: () => void;
}

export interface MkBreadcrumbProps {
  /** Path entries from root to the current page. */
  items: readonly MkBreadcrumbItem[];
  /** Maximum number of visible entries before collapsing middle items behind a button. */
  maxItems?: number;
  /** Accessible name for the navigation landmark. Defaults to the built-in label. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkBreadcrumbProps>(), { maxItems: undefined, ariaLabel: undefined });
const emit = defineEmits<{
  /** An entry was tapped. Open the page of `item.href` here, because only the app knows how. */
  (e: 'select', item: MkBreadcrumbItem, index: number): void
}>();

const expanded = ref(false);
const entries = computed(() =>
  computeBreadcrumbItems(
    props.items.map((item, index) => ({ id: String(index), label: item.label, href: item.href })),
    { maxItems: expanded.value ? undefined : props.maxItems }
  ).map((entry) => {
    const item = props.items[Number(entry.id)];
    return {
      id: entry.id,
      kind: entry.kind,
      isCurrent: entry.isCurrent,
      leads: item?.href !== undefined || item?.onClick !== undefined,
      label: entry.collapsedItems
        ? formatMessage(theme.value.messages.showMoreItems, {
            count: formatNumber(entry.collapsedItems.length, theme.value.locale),
          })
        : entry.label,
    };
  })
);

function onSelect(index: number) {
  const item = props.items[index];
  if (!item) return;
  item.onClick?.();
  emit('select', item, index);
}
</script>
