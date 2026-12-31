<template>
  <view :class="rootClass">
    <view v-if="isOpen && hasItems" :class="part('fab', 'menu')" role="menu" :aria-label="label">
      <view
        v-for="(item, index) in items"
        :key="item.id"
        :class="part('fab', 'item')"
        hover-class="mk-pressed"
        role="menuitem"
        @tap.stop="onItemTap(item)"
      >
        <text :class="part('fab', 'item-label')">{{ item.label }}</text>
        <view v-if="$slots['item-icon']" :class="part('fab', 'item-icon')" aria-hidden="true">
          <slot name="item-icon" :item="item" :index="index" />
        </view>
      </view>
    </view>
    <view
      :class="part('fab', 'trigger', { open: isOpen && hasItems, extended })"
      hover-class="mk-pressed"
      role="button"
      :aria-label="extended ? undefined : label"
      :aria-expanded="hasItems ? isOpen : undefined"
      @tap="onTriggerTap"
    >
      <view :class="part('fab', 'icon', { rotated: isOpen && hasItems })" aria-hidden="true">
        <slot name="icon">
          <view :class="part('fab', 'plus')" />
        </slot>
      </view>
      <text v-if="extended" :class="part('fab', 'label')">{{ label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();

export type MkFabPosition = 'bottom-end' | 'bottom-start' | 'bottom-center' | null;

export interface MkFabItem {
  /** Action identifier. */
  id: string;
  /** Label shown beside the secondary button. */
  label: string;
  /** Callback run when this action is selected. */
  onSelect?: () => void;
}

export interface MkFabProps {
  /** Accessible name of the button; also shown beside the icon when `extended`. */
  label: string;
  /** Shows the label beside the icon in a pill button. */
  extended?: boolean;
  /** Smaller buttons opened above the FAB on tap. */
  items?: readonly MkFabItem[];
  /** Pins the button to the bottom of the viewport, or leaves it in flow when unset. */
  position?: MkFabPosition;
  /** Controlled open state. Use with `v-model:open`. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
}

/**
 * @slot item-icon - Icon of each small button. Use `item.id` to pick it.
 * @slot icon - Icon of the main button. Defaults to a plus.
 */
const props = withDefaults(defineProps<MkFabProps>(), {
  extended: false,
  items: undefined,
  position: null,
  open: undefined,
  defaultOpen: false,
});

const emit = defineEmits<{
  /** The button was tapped. Fires only without `items`, because with them a tap opens the menu. */
  (e: 'press'): void;
  /** One of the `items` was tapped. Fires after its own `onSelect`, then the menu closes. */
  (e: 'select', id: string): void;
  /** The menu opened or closed. */
  (e: 'update:open', open: boolean): void;
}>();

const ownOpen = ref(props.defaultOpen);
const hasItems = computed(() => Boolean(props.items && props.items.length > 0));
const isOpen = computed(() => hasItems.value && (props.open ?? ownOpen.value));

const rootClass = computed(() =>
  part('fab', 'root', {
    position: props.position ?? undefined,
    open: isOpen.value,
    extended: props.extended,
  })
);

function setOpen(next: boolean) {
  if (props.open === undefined) ownOpen.value = next;
  emit('update:open', next);
}

function onTriggerTap() {
  if (hasItems.value) setOpen(!isOpen.value);
  else emit('press');
}

function onItemTap(item: MkFabItem) {
  item.onSelect?.();
  emit('select', item.id);
  setOpen(false);
}
</script>
