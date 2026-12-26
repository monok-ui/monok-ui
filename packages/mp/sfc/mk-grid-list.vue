<template>
  <view
    :class="rootClass"
    role="grid"
    data-scope="grid-list"
    :aria-label="label || 'Grid list'"
    :aria-multiselectable="selectionMode === 'multiple' ? 'true' : undefined"
    :data-selection-mode="snapshot.selectionMode"
    :data-disabled="String(snapshot.disabled)"
  >
    <view
      v-for="item in snapshot.items"
      :key="item.id"
      :class="rowClass(item)"
      role="row"
      :data-id="item.id"
      :data-focused="String(item.id === snapshot.focusedId)"
      :data-selected="selectionMode === 'none' ? undefined : String(isSelected(item.id))"
      :aria-selected="selectionMode === 'none' ? undefined : String(isSelected(item.id))"
      :aria-disabled="item.disabled || snapshot.disabled ? 'true' : undefined"
      :hover-class="item.disabled || snapshot.disabled ? '' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleRowTap(item)"
    >
      <text
        v-if="selectionMode !== 'none'"
        :class="`mk-${designId}-grid-list__indicator`"
        aria-hidden="true"
      >
        {{ isSelected(item.id) ? '✓' : '○' }}
      </text>
      <text :class="`mk-${designId}-grid-list__text`">{{ item.textValue }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpGridListModel,
  type MpGridListItem,
  type MpGridListSelectionMode,
  type MpGridListSnapshot,
} from '@monok-ui/mp/grid-list';

export interface MkGridListProps {
  /** Zero-DOM selectable GridList SFC template for uni-app easycom. */
  designId?: string;
  items: MpGridListItem[];
  selectionMode?: MpGridListSelectionMode;
  selectedIds?: string[];
  disabled?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<MkGridListProps>(), {
  designId: 'solid',
  selectionMode: 'none',
  selectedIds: () => [],
  disabled: false,
  label: '',
});

const emit = defineEmits<{
  (e: 'update:selectedIds', ids: string[]): void;
  (e: 'selection-change', ids: string[]): void;
  (e: 'activate', id: string): void;
}>();

const model = createMpGridListModel({
  items: props.items,
  selectionMode: props.selectionMode,
  defaultSelectedIds: props.selectedIds,
  disabled: props.disabled,
  onSelectionChange: (ids) => {
    emit('update:selectedIds', ids);
    emit('selection-change', ids);
  },
  onActivate: (id) => {
    emit('activate', id);
  },
});

const snapshot = ref<MpGridListSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

onBeforeUnmount(() => {
  unsubscribe();
});

watch(
  () => props.items,
  (next) => {
    model.setItems(next || []);
  },
  { deep: true }
);

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-grid-list__root`,
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function isSelected(id: string): boolean {
  return snapshot.value.selectedIds.includes(id);
}

function rowClass(item: MpGridListItem): string {
  return [
    `mk-${props.designId}-grid-list__item`,
    isSelected(item.id) ? 'mk-selected' : '',
    item.disabled || snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleRowTap(item: MpGridListItem) {
  if (snapshot.value.disabled || item.disabled) return;
  model.focusItem(item.id);
  if (props.selectionMode !== 'none') {
    model.toggleSelect(item.id);
  }
  emit('activate', item.id);
}
</script>
