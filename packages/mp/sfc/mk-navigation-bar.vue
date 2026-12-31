<template>
  <view :class="rootClass" :style="collapseStyle">
    <view :class="part('navigation-bar', 'edge')" aria-hidden="true" />
    <view :class="part('navigation-bar', 'row')">
      <view :class="part('navigation-bar', 'leading')">
        <view v-if="$slots.leading" :class="part('navigation-bar', 'group')">
          <slot name="leading" />
        </view>
      </view>
      <view :class="part('navigation-bar', 'heading')">
        <view
          :class="part('navigation-bar', 'title')"
          :role="largeTitle ? undefined : 'heading'"
          :aria-level="largeTitle ? undefined : headingLevel"
          :aria-hidden="largeTitle ? 'true' : undefined"
        >
          <slot name="title">{{ title }}</slot>
        </view>
        <view v-if="subtitle" :class="part('navigation-bar', 'subtitle')">{{ subtitle }}</view>
      </view>
      <view :class="part('navigation-bar', 'trailing')">
        <view v-if="$slots.trailing" :class="part('navigation-bar', 'group')">
          <slot name="trailing" />
        </view>
      </view>
    </view>
    <view
      v-if="largeTitle"
      :id="largeId"
      :class="part('navigation-bar', 'large-title')"
      role="heading"
      :aria-level="headingLevel"
    >
      <slot name="title">{{ title }}</slot>
    </view>
    <view v-if="$slots.below" :class="part('navigation-bar', 'below')">
      <slot name="below" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();
const instance = getCurrentInstance();
const largeId = `mk-nav-large-${instance?.uid ?? 0}`;
const largeHeight = ref(45);

export interface MkNavigationBarProps {
  /** Name of the page. */
  title?: string;
  /** Small line under the title. */
  subtitle?: string;
  /** Shows the title large below the bar. It moves into the bar as `scrollTop` grows. */
  largeTitle?: boolean;
  /** Heading level of the title. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Vertical scroll offset of the page or scroll-view, in pixels. */
  scrollTop?: number;
}

/**
 * @slot leading - Buttons at the start, such as `mk-back-button`. They share one piece of glass.
 * @slot title - Content in place of `title`. With `largeTitle` it appears both in the bar and below it.
 * @slot trailing - Buttons at the end. They share one piece of glass.
 * @slot below - A row under the bar, such as a search field or tabs.
 */
const props = withDefaults(defineProps<MkNavigationBarProps>(), {
  title: undefined,
  subtitle: undefined,
  largeTitle: false,
  headingLevel: 1,
  scrollTop: 0,
});

function measureLarge() {
  if (!props.largeTitle) return;
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${largeId}`)
    .boundingClientRect((rect) => {
      const box = rect as { height?: number } | null;
      if (box?.height && box.height > 0) largeHeight.value = box.height;
    })
    .exec();
}

onMounted(() => void nextTick(measureLarge));
watch(() => props.largeTitle, () => void nextTick(measureLarge));

const collapsed = computed(() => {
  const top = Math.max(0, props.scrollTop);
  if (!props.largeTitle) return top > 0 ? 1 : 0;
  return Math.min(1, top / Math.max(1, largeHeight.value));
});

const scrolled = computed(() => props.scrollTop > 0);

const collapseStyle = computed(
  () => `--mk-collapsed: ${collapsed.value.toFixed(3)};`
);

const rootClass = computed(() =>
  part('navigation-bar', 'root', {
    large: props.largeTitle,
    scrolled: scrolled.value,
  })
);
</script>
