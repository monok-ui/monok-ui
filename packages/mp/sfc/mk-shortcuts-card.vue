<template>
  <view
    :class="`mk-${designId}-shortcuts-card__root`"
    role="region"
    :aria-label="title || 'Keyboard shortcuts'"
    data-scope="shortcuts-card"
  >
    <view :class="`mk-${designId}-shortcuts-card__header`">
      <text :class="`mk-${designId}-shortcuts-card__title`">{{ title }}</text>
      <text v-if="subtitle" :class="`mk-${designId}-shortcuts-card__subtitle`">{{ subtitle }}</text>
    </view>

    <view v-if="filterable" :class="`mk-${designId}-shortcuts-card__filter`">
      <input
        :class="`mk-${designId}-shortcuts-card__input`"
        type="text"
        :value="query"
        :placeholder="filterPlaceholder"
        :aria-label="filterPlaceholder"
        @input="handleFilterInput"
      />
    </view>

    <view :class="`mk-${designId}-shortcuts-card__list`" role="list">
      <view
        v-for="entry in filteredEntries"
        :key="entry.id"
        :class="`mk-${designId}-shortcuts-card__row`"
        role="listitem"
        @tap="handleSelect(entry)"
      >
        <view :class="`mk-${designId}-shortcuts-card__copy`">
          <text v-if="entry.group" :class="`mk-${designId}-shortcuts-card__group`">
            {{ entry.group }}
          </text>
          <text :class="`mk-${designId}-shortcuts-card__desc`">{{ entry.description }}</text>
        </view>
        <view :class="`mk-${designId}-shortcuts-card__keys`">
          <text
            v-for="(cap, capIdx) in entry.keys"
            :key="`${entry.id}-${capIdx}`"
            :class="`mk-${designId}-shortcuts-card__kbd`"
          >
            {{ cap }}
          </text>
        </view>
      </view>

      <text
        v-if="filteredEntries.length === 0"
        :class="`mk-${designId}-shortcuts-card__empty`"
      >
        {{ emptyText }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkShortcutEntry {
  id: string;
  description: string;
  keys: string[];
  group?: string;
}

export interface MkShortcutsCardProps {
  /** Searchable keyboard shortcuts card SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  subtitle?: string;
  entries: MkShortcutEntry[];
  filterable?: boolean;
  filterPlaceholder?: string;
  emptyText?: string;
}

const props = withDefaults(defineProps<MkShortcutsCardProps>(), {
  designId: 'solid',
  title: 'Keyboard Shortcuts',
  subtitle: '',
  filterable: true,
  filterPlaceholder: 'Filter shortcuts...',
  emptyText: 'No matching shortcuts',
});

const emit = defineEmits<{
  (e: 'select', entry: MkShortcutEntry): void;
}>();

const query = ref('');

const filteredEntries = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.entries;
  return props.entries.filter((entry) => {
    const haystack = [entry.description, entry.group || '', ...entry.keys].join(' ').toLowerCase();
    return haystack.includes(q);
  });
});

function handleFilterInput(event: unknown) {
  const detail = (event as { detail?: { value?: string } } | null)?.detail;
  if (detail && typeof detail.value === 'string') {
    query.value = detail.value;
    return;
  }
  const target = (event as { target?: { value?: string } } | null)?.target;
  query.value = typeof target?.value === 'string' ? target.value : '';
}

function handleSelect(entry: MkShortcutEntry) {
  emit('select', entry);
}
</script>
