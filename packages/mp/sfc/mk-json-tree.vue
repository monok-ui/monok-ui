<template>
  <view
    :class="rootClass"
    role="tree"
    :aria-label="label"
    data-scope="json-tree"
    :data-expanded-count="String(snapshot.expandedPaths.length)"
  >
    <view v-if="showControls" :class="`mk-${designId}-json-tree__controls`">
      <view
        :class="`mk-${designId}-json-tree__control-btn`"
        role="button"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="model.expandAll()"
      >
        <text>{{ expandAllLabel }}</text>
      </view>
      <view
        :class="`mk-${designId}-json-tree__control-btn`"
        role="button"
        :hover-class="'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="model.collapseAll()"
      >
        <text>{{ collapseAllLabel }}</text>
      </view>
    </view>

    <view
      v-for="node in snapshot.visibleNodes"
      :key="node.path"
      :class="[
        `mk-${designId}-json-tree__node`,
        `mk-kind-${node.kind}`,
        node.expandable ? 'mk-expandable' : 'mk-leaf',
      ]"
      role="treeitem"
      :aria-expanded="node.expandable ? String(node.expanded) : undefined"
      :data-path="node.path"
      :data-state="node.expandable ? (node.expanded ? 'expanded' : 'collapsed') : 'leaf'"
      :style="{ paddingInlineStart: `${node.depth * 14}px` }"
      :hover-class="node.expandable ? 'mk-pressed' : ''"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleNodeTap(node)"
    >
      <text v-if="node.expandable" :class="`mk-${designId}-json-tree__caret`">
        {{ node.expanded ? '▾' : '▸' }}
      </text>
      <text :class="`mk-${designId}-json-tree__key`">{{ node.key }}:</text>
      <text :class="`mk-${designId}-json-tree__summary`">{{ node.summary }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpJsonTreeModel,
  type MpJsonTreeFlatNode,
  type MpJsonTreeSnapshot,
} from '@monok-ui/mp/json-tree';

export interface MkJsonTreeProps {
  /** Zero-DOM cycle-safe JSON tree viewer SFC template for uni-app easycom. */
  designId?: string;
  label?: string;
  source: unknown;
  defaultExpandedPaths?: string[];
  maxDepth?: number;
  showControls?: boolean;
  expandAllLabel?: string;
  collapseAllLabel?: string;
}

const props = withDefaults(defineProps<MkJsonTreeProps>(), {
  designId: 'solid',
  label: 'JSON tree',
  defaultExpandedPaths: () => ['$'],
  maxDepth: 6,
  showControls: true,
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
});

const emit = defineEmits<{
  (e: 'expanded-change', expandedPaths: readonly string[]): void;
}>();

const model = createMpJsonTreeModel({
  data: props.source,
  defaultExpandedPaths: props.defaultExpandedPaths,
  maxDepth: props.maxDepth,
  onExpandedChange: (expandedPaths) => emit('expanded-change', expandedPaths),
});

const snapshot = ref<MpJsonTreeSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.source,
  (nextSource) => {
    model.setData(nextSource);
  }
);

watch(
  () => props.maxDepth,
  (nextDepth) => {
    model.setMaxDepth(nextDepth);
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() => `mk-${props.designId}-json-tree__root`);

function handleNodeTap(node: MpJsonTreeFlatNode) {
  if (!node.expandable) return;
  model.toggle(node.path);
}

defineExpose({
  toggle: (path: string) => model.toggle(path),
  expandAll: () => model.expandAll(),
  collapseAll: () => model.collapseAll(),
});
</script>
