<template>
  <view
    :class="`mk-${designId}-breadcrumbs__root`"
    role="navigation"
    :aria-label="label || 'Breadcrumb'"
  >
    <template v-for="(entry, idx) in displayEntries" :key="entry.key">
      <text
        v-if="idx > 0"
        :class="`mk-${designId}-breadcrumbs__separator`"
        aria-hidden="true"
      >
        {{ separator }}
      </text>
      <text
        v-if="entry.kind === 'ellipsis'"
        :class="`mk-${designId}-breadcrumbs__ellipsis`"
        aria-hidden="true"
      >
        …
      </text>
      <view
        v-else
        :class="[
          `mk-${designId}-breadcrumbs__item`,
          entry.isLast ? 'mk-breadcrumb-current' : '',
        ]"
        :aria-current="entry.isLast ? 'page' : undefined"
        :role="entry.isLast ? 'text' : 'link'"
        :hover-class="!entry.isLast ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="handleSelect(entry)"
      >
        <text>{{ entry.label }}</text>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkBreadcrumbItem {
  id: string;
  label: string;
  href?: string;
}

export interface MkBreadcrumbsProps {
  /** Breadcrumb trail SFC template for uni-app easycom with optional middle collapse. */
  designId?: string;
  items: MkBreadcrumbItem[];
  label?: string;
  separator?: string;
  maxItems?: number;
}

const props = withDefaults(defineProps<MkBreadcrumbsProps>(), {
  designId: 'solid',
  label: 'Breadcrumb',
  separator: '/',
  maxItems: 0,
});

const emit = defineEmits<{
  (e: 'select', item: MkBreadcrumbItem, index: number): void;
}>();

type DisplayEntry =
  | { kind: 'ellipsis'; key: string }
  | { kind: 'item'; key: string; item: MkBreadcrumbItem; label: string; index: number; isLast: boolean };

const displayEntries = computed<DisplayEntry[]>(() => {
  const list = props.items ?? [];
  const total = list.length;
  if (total === 0) return [];
  const limit = Number.isFinite(props.maxItems) ? Math.trunc(props.maxItems) : 0;

  if (limit >= 2 && total > limit) {
    const first = list[0]!;
    const tailStart = total - (limit - 1);
    const entries: DisplayEntry[] = [
      { kind: 'item', key: `item-${first.id}`, item: first, label: first.label, index: 0, isLast: false },
      { kind: 'ellipsis', key: 'ellipsis' },
    ];
    for (let i = tailStart; i < total; i += 1) {
      const current = list[i]!;
      entries.push({
        kind: 'item',
        key: `item-${current.id}`,
        item: current,
        label: current.label,
        index: i,
        isLast: i === total - 1,
      });
    }
    return entries;
  }

  return list.map((item, idx) => ({
    kind: 'item' as const,
    key: `item-${item.id}`,
    item,
    label: item.label,
    index: idx,
    isLast: idx === total - 1,
  }));
});

function handleSelect(entry: DisplayEntry) {
  if (entry.kind !== 'item' || entry.isLast) return;
  emit('select', entry.item, entry.index);
}
</script>
