<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`Release ${versionTag} ${title}`"
    data-scope="release-note-card"
    :data-channel="channel"
  >
    <view :class="`mk-${designId}-release-note-card__header`">
      <view :class="`mk-${designId}-release-note-card__badges`">
        <text :class="`mk-${designId}-release-note-card__version`">{{ versionTag }}</text>
        <text :class="`mk-${designId}-release-note-card__channel mk-channel-${channel}`">
          {{ channel }}
        </text>
      </view>
      <text v-if="publishedAt" :class="`mk-${designId}-release-note-card__date`">
        {{ publishedAt }}
      </text>
    </view>

    <text :class="`mk-${designId}-release-note-card__title`">{{ title }}</text>
    <text v-if="summary" :class="`mk-${designId}-release-note-card__summary`">{{ summary }}</text>

    <view v-if="highlights.length > 0" :class="`mk-${designId}-release-note-card__list`">
      <text
        v-for="(entry, idx) in highlights"
        :key="`${idx}-${entry}`"
        :class="`mk-${designId}-release-note-card__item`"
      >
        • {{ entry }}
      </text>
    </view>

    <view v-if="showAction" :class="`mk-${designId}-release-note-card__footer`">
      <view
        :class="`mk-${designId}-release-note-card__action`"
        role="button"
        hover-class="mk-pressed"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="emit('openNotes', versionTag)"
      >
        <text>{{ actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkReleaseNoteChannel = 'stable' | 'beta' | 'canary';

export interface MkReleaseNoteCardProps {
  /** Zero-blur release note summary card SFC template for uni-app easycom. */
  designId?: string;
  versionTag: string;
  title: string;
  summary?: string;
  channel?: MkReleaseNoteChannel;
  publishedAt?: string;
  highlights?: string[];
  showAction?: boolean;
  actionLabel?: string;
}

const props = withDefaults(defineProps<MkReleaseNoteCardProps>(), {
  designId: 'solid',
  summary: '',
  channel: 'stable',
  publishedAt: '',
  highlights: () => [],
  showAction: true,
  actionLabel: 'Read notes',
});

const emit = defineEmits<{
  (e: 'openNotes', versionTag: string): void;
}>();

const rootClass = computed(() =>
  [`mk-${props.designId}-release-note-card__root`, `mk-channel-${props.channel}`].join(' ')
);
</script>
