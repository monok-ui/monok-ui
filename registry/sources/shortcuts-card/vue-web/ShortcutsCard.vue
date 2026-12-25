<script setup lang="ts">
import { computed, ref } from 'vue';

export interface ShortcutBinding {
  id: string;
  label: string;
  keys: readonly string[];
  category?: string;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    shortcuts: readonly ShortcutBinding[];
    filterPlaceholder?: string;
    emptyLabel?: string;
  }>(),
  {
    title: 'Keyboard shortcuts',
    filterPlaceholder: 'Filter shortcuts…',
    emptyLabel: 'No matching shortcuts.',
  }
);

const query = ref('');

const grouped = computed(() => {
  const norm = query.value.trim().toLowerCase();
  const filtered = norm
    ? props.shortcuts.filter(
        (s) =>
          s.label.toLowerCase().includes(norm) ||
          (s.category?.toLowerCase().includes(norm) ?? false) ||
          s.keys.some((k) => k.toLowerCase().includes(norm))
      )
    : props.shortcuts;

  const map = new Map<string, ShortcutBinding[]>();
  for (const item of filtered) {
    const cat = item.category || 'General';
    const list = map.get(cat) ?? [];
    list.push(item);
    map.set(cat, list);
  }
  return Array.from(map.entries());
});
</script>

<template>
  <section class="mk-community-shortcuts" :aria-label="title">
    <header class="mk-community-shortcuts__header">
      <h3 class="mk-community-shortcuts__title">{{ title }}</h3>
      <input
        v-model="query"
        type="search"
        class="mk-community-shortcuts__filter"
        :placeholder="filterPlaceholder"
        :aria-label="filterPlaceholder"
      />
    </header>

    <p v-if="grouped.length === 0" class="mk-community-shortcuts__empty">{{ emptyLabel }}</p>

    <div v-for="[category, items] in grouped" :key="category" class="mk-community-shortcuts__group">
      <h4 class="mk-community-shortcuts__category">{{ category }}</h4>
      <ul class="mk-community-shortcuts__list">
        <li v-for="item in items" :key="item.id" class="mk-community-shortcuts__row">
          <span class="mk-community-shortcuts__label">{{ item.label }}</span>
          <span class="mk-community-shortcuts__keys">
            <kbd v-for="(key, idx) in item.keys" :key="`${item.id}-${idx}`" class="mk-community-shortcuts__kbd">
              {{ key }}
            </kbd>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>
