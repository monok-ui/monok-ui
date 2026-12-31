<template>
  <view :class="rootClass">
    <view
      v-if="isOpen"
      :class="part('sidebar', 'scrim')"
      aria-hidden="true"
      @tap="setOpen(false)"
      @touchmove.stop.prevent="noop"
    />
    <view v-if="isOpen" :class="part('sidebar', 'panel')" role="navigation" :aria-label="label">
      <view v-if="$slots.header" :class="part('sidebar', 'header')">
        <slot name="header" />
      </view>
      <scroll-view scroll-y :class="part('sidebar', 'content')">
        <view v-for="(group, gIdx) in groups" :key="gIdx" :class="part('sidebar', 'group')">
          <view
            v-if="group.label && group.collapsible"
            :class="part('sidebar', 'group-trigger')"
            role="button"
            :aria-expanded="!folded.has(gIdx)"
            @tap="toggleGroup(gIdx)"
          >
            <text>{{ group.label }}</text>
            <view :class="part('sidebar', 'chevron', { expanded: !folded.has(gIdx) })" aria-hidden="true" />
          </view>
          <view v-else-if="group.label" :class="part('sidebar', 'group-label')">{{ group.label }}</view>
          <view v-if="!folded.has(gIdx)" :class="part('sidebar', 'list')" role="list" :aria-label="group.label">
            <view v-for="item in group.items" :key="item.value" :class="part('sidebar', 'row')" role="listitem">
              <view
                :class="itemClass(item)"
                :hover-class="item.disabled ? 'none' : 'mk-pressed'"
                role="button"
                :aria-current="item.value === currentValue ? 'page' : undefined"
                :aria-disabled="Boolean(item.disabled)"
                @tap="onSelect(item)"
              >
                <view v-if="$slots.icon" :class="part('sidebar', 'icon')" aria-hidden="true">
                  <slot name="icon" :item="item" />
                </view>
                <text :class="part('sidebar', 'label')">{{ item.label }}</text>
                <text v-if="item.badge !== undefined" :class="part('sidebar', 'badge')">{{ item.badge }}</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
      <view v-if="$slots.footer" :class="part('sidebar', 'footer')">
        <slot name="footer" />
      </view>
    </view>
    <view :class="part('sidebar', 'main')">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();

export interface MkSidebarItem {
  /** Unique row identifier. */
  value: string;
  /** Text of the row. The `icon` slot gives its icon. */
  label: string;
  /** Small text at the end, such as a count. */
  badge?: string | number;
  /** Route path of the page. */
  href?: string;
  /** Disables selecting this row. */
  disabled?: boolean;
}

export interface MkSidebarGroup {
  /** Heading of the group. */
  label?: string;
  /** Rows inside the group. */
  items: readonly MkSidebarItem[];
  /** Lets the heading fold the group. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
}

export interface MkSidebarProps {
  /** Name for screen readers. */
  label: string;
  /** Rows, in groups. */
  groups: readonly MkSidebarGroup[];
  /** Chosen row. Use with `v-model`. */
  modelValue?: string;
  /** Initially chosen row without `v-model`. */
  defaultValue?: string;
  /** Open state. Use with `v-model:open`. */
  open?: boolean;
  /** Opens it on first render. It starts closed on every screen size. */
  defaultOpen?: boolean;
  /** Side of the content it is on. */
  side?: 'start' | 'end';
}

/**
 * @slot header - Stays above the rows.
 * @slot icon - Icon of each row. Use `item.value` to pick it.
 * @slot footer - Stays below the rows.
 * @slot default - The page beside the sidebar.
 */
const props = withDefaults(defineProps<MkSidebarProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  open: undefined,
  defaultOpen: false,
  side: 'start',
});

const emit = defineEmits<{
  /** A row was tapped. The sidebar does not open `href`, so do that here. */
  (e: 'update:modelValue', value: string): void;
  /** The sidebar closed, after a row was chosen or a tap beside it. Open it yourself with `v-model:open`. */
  (e: 'update:open', open: boolean): void;
}>();

const ownValue = ref(props.defaultValue);
const ownOpen = ref(props.defaultOpen);
const folded = ref(
  new Set(props.groups.flatMap((group, index) => (group.collapsible && group.defaultCollapsed ? [index] : [])))
);

const currentValue = computed(() => props.modelValue ?? ownValue.value);
const isOpen = computed(() => props.open ?? ownOpen.value);
const noop = () => {};

const rootClass = computed(() =>
  part('sidebar', 'root', {
    state: isOpen.value ? 'open' : 'closed',
    side: props.side,
  })
);

const itemClass = (item: MkSidebarItem) =>
  part('sidebar', 'item', {
    current: item.value === currentValue.value,
    disabled: item.disabled,
  });

function setOpen(next: boolean) {
  ownOpen.value = next;
  emit('update:open', next);
}

function toggleGroup(index: number) {
  const next = new Set(folded.value);
  if (!next.delete(index)) next.add(index);
  folded.value = next;
}

function onSelect(item: MkSidebarItem) {
  if (item.disabled) return;
  ownValue.value = item.value;
  emit('update:modelValue', item.value);
  setOpen(false);
}
</script>
