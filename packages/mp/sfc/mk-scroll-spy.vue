<template>
  <view
    :class="rootClass"
    role="navigation"
    :aria-label="ariaLabel"
    data-scope="scroll-spy"
    :data-active-id="snapshot.activeId ?? undefined"
    :data-offset-px="String(snapshot.offsetPx)"
  >
    <view
      v-for="section in items"
      :key="section.id"
      :class="[
        `mk-${designId}-scroll-spy__link`,
        snapshot.activeId === section.id ? 'mk-active' : '',
      ]"
      data-part="link"
      :data-active="String(snapshot.activeId === section.id)"
      :data-state="snapshot.activeId === section.id ? 'active' : 'inactive'"
      :aria-current="snapshot.activeId === section.id ? 'location' : undefined"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleSelect(section.id)"
    >
      <text>{{ section.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpScrollSpyModel,
  type MpScrollSpySnapshot,
} from '@monok-ui/mp/scroll-spy';

export interface MkScrollSpyItem {
  id: string;
  label: string;
  top: number;
}

export interface MkScrollSpyProps {
  /** Zero-blur scroll spy navigation SFC template for uni-app easycom. */
  designId?: string;
  items: MkScrollSpyItem[];
  scrollTop?: number;
  offsetPx?: number;
  viewportHeight?: number;
  scrollHeight?: number;
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkScrollSpyProps>(), {
  designId: 'solid',
  scrollTop: 0,
  offsetPx: 80,
  viewportHeight: 0,
  scrollHeight: 0,
  ariaLabel: 'Section navigation',
});

const emit = defineEmits<{
  (e: 'activeChange', activeId: string | null): void;
  (e: 'select', sectionId: string): void;
}>();

const model = createMpScrollSpyModel({
  sections: props.items.map((item) => ({ id: item.id, top: item.top })),
  defaultScrollTop: props.scrollTop,
  offsetPx: props.offsetPx,
  viewportHeight: props.viewportHeight,
  scrollHeight: props.scrollHeight,
  onActiveChange: (activeId) => emit('activeChange', activeId),
});

const snapshot = ref<MpScrollSpySnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.items,
  (nextItems) => {
    model.setSections(nextItems.map((item) => ({ id: item.id, top: item.top })));
  },
  { deep: true }
);

watch(
  () => props.scrollTop,
  (nextTop) => {
    model.setScrollTop(nextTop);
  }
);

watch(
  () => props.offsetPx,
  (nextOffset) => {
    model.setOffsetPx(nextOffset);
  }
);

watch(
  () => [props.viewportHeight, props.scrollHeight] as const,
  ([vh, sh]) => {
    model.setViewport(vh, sh);
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() => `mk-${props.designId}-scroll-spy__root`);

function handleSelect(sectionId: string) {
  emit('select', sectionId);
}

defineExpose({
  setScrollTop: (next: number) => model.setScrollTop(next),
  setViewport: (vh: number, sh: number) => model.setViewport(vh, sh),
  reset: () => model.reset(),
});
</script>
