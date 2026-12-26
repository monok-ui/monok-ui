<template>
  <view
    :class="rootClass"
    role="region"
    :aria-label="label"
    data-scope="disclosure-group"
    :data-allows-multiple="String(snapshot.allowsMultipleExpanded)"
    :data-disabled="String(snapshot.disabled)"
  >
    <view
      v-if="showBulkActions && snapshot.allowsMultipleExpanded"
      :class="`mk-${designId}-disclosure-group__actions`"
    >
      <view
        :class="`mk-${designId}-disclosure-group__action-btn`"
        role="button"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleExpandAll"
      >
        <text>{{ expandAllLabel }}</text>
      </view>
      <view
        :class="`mk-${designId}-disclosure-group__action-btn`"
        role="button"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleCollapseAll"
      >
        <text>{{ collapseAllLabel }}</text>
      </view>
    </view>

    <view
      v-for="entry in items"
      :key="entry.id"
      :class="[
        `mk-${designId}-disclosure-group__item`,
        isExpanded(entry.id) ? 'mk-open' : 'mk-closed',
        entry.disabled || snapshot.disabled ? 'mk-disabled' : '',
      ]"
      :data-state="isExpanded(entry.id) ? 'open' : 'closed'"
    >
      <view
        :class="`mk-${designId}-disclosure-group__trigger`"
        role="button"
        :aria-expanded="String(isExpanded(entry.id))"
        :aria-disabled="entry.disabled || snapshot.disabled ? 'true' : undefined"
        :hover-class="entry.disabled || snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggle(entry)"
      >
        <text :class="`mk-${designId}-disclosure-group__title`">{{ entry.title }}</text>
        <text :class="`mk-${designId}-disclosure-group__indicator`">
          {{ isExpanded(entry.id) ? '−' : '+' }}
        </text>
      </view>

      <view
        v-if="isExpanded(entry.id)"
        :class="`mk-${designId}-disclosure-group__panel`"
      >
        <text v-if="entry.body">{{ entry.body }}</text>
        <slot v-else :name="`panel-${entry.id}`" :item="entry" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpDisclosureGroupModel,
  type MpDisclosureGroupSnapshot,
} from '@monok-ui/mp/disclosure-group';

export interface MkDisclosureGroupItem {
  id: string;
  title: string;
  body?: string;
  disabled?: boolean;
}

export interface MkDisclosureGroupProps {
  /** Zero-DOM disclosure group SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  items: MkDisclosureGroupItem[];
  allowsMultiple?: boolean;
  defaultExpandedIds?: string[];
  disabled?: boolean;
  showBulkActions?: boolean;
  expandAllLabel?: string;
  collapseAllLabel?: string;
}

const props = withDefaults(defineProps<MkDisclosureGroupProps>(), {
  designId: 'solid',
  label: 'Disclosure group',
  allowsMultiple: false,
  defaultExpandedIds: () => [],
  disabled: false,
  showBulkActions: false,
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
});

const emit = defineEmits<{
  (e: 'change', expandedIds: string[]): void;
}>();

const model = createMpDisclosureGroupModel({
  itemIds: props.items.map((item) => item.id),
  allowsMultipleExpanded: props.allowsMultiple,
  defaultExpandedIds: props.defaultExpandedIds,
  disabled: props.disabled,
  onExpandedChange: (expandedIds) => emit('change', expandedIds),
});

const snapshot = ref<MpDisclosureGroupSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.items.map((item) => item.id),
  (ids) => {
    model.setItemIds(ids);
  }
);

watch(
  () => props.allowsMultiple,
  (next) => {
    model.setAllowsMultiple(Boolean(next));
  }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-disclosure-group__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function isExpanded(id: string): boolean {
  return snapshot.value.expandedIds.includes(id);
}

function handleToggle(entry: MkDisclosureGroupItem) {
  if (snapshot.value.disabled || entry.disabled) return;
  model.toggle(entry.id);
}

function handleExpandAll() {
  if (snapshot.value.disabled || !snapshot.value.allowsMultipleExpanded) return;
  model.expandAll();
}

function handleCollapseAll() {
  if (snapshot.value.disabled) return;
  model.collapseAll();
}

defineExpose({
  expandAll: handleExpandAll,
  collapseAll: handleCollapseAll,
  toggle: (id: string) => model.toggle(id),
});
</script>
