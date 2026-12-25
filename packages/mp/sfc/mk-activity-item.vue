<template>
  <view
    :class="rootClass"
    role="listitem"
    :hover-class="clickable ? 'mk-pressed' : 'none'"
    :hover-start-time="0"
    :hover-stay-time="90"
    @tap="handleTap"
  >
    <view :class="`mk-${designId}-activity-item__leading`">
      <slot name="avatar">
        <view :class="`mk-${designId}-activity-item__avatar`">
          <image
            v-if="avatarSrc"
            :src="avatarSrc"
            :alt="actor || title || ''"
            mode="aspectFill"
            :class="`mk-${designId}-activity-item__img`"
          />
          <text v-else :class="`mk-${designId}-activity-item__initials`">
            {{ initials || '•' }}
          </text>
        </view>
      </slot>
      <view
        v-if="tone"
        :class="[`mk-${designId}-activity-item__dot`, `mk-tone-${tone}`]"
        aria-hidden="true"
      />
    </view>

    <view :class="`mk-${designId}-activity-item__body`">
      <view :class="`mk-${designId}-activity-item__header`">
        <text :class="`mk-${designId}-activity-item__title`">
          <text v-if="actor" :class="`mk-${designId}-activity-item__actor`">{{ actor }} </text>{{ title }}
        </text>
        <text v-if="timestamp" :class="`mk-${designId}-activity-item__time`">{{ timestamp }}</text>
      </view>
      <text v-if="description" :class="`mk-${designId}-activity-item__description`">
        {{ description }}
      </text>
      <slot />
    </view>

    <view v-if="$slots.action" :class="`mk-${designId}-activity-item__action`">
      <slot name="action" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkActivityTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface MkActivityItemProps {
  /** Activity feed row SFC template for uni-app easycom. */
  designId?: string;
  actor?: string;
  title: string;
  description?: string;
  timestamp?: string;
  avatarSrc?: string;
  initials?: string;
  tone?: MkActivityTone;
  unread?: boolean;
  clickable?: boolean;
}

const props = withDefaults(defineProps<MkActivityItemProps>(), {
  designId: 'solid',
  actor: '',
  description: '',
  timestamp: '',
  avatarSrc: '',
  initials: '',
  tone: 'neutral',
  unread: false,
  clickable: false,
});

const emit = defineEmits<{
  (e: 'select'): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-activity-item__root`,
    `mk-tone-${props.tone}`,
    props.unread ? 'mk-activity-unread' : '',
    props.clickable ? 'mk-interactive' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleTap() {
  if (!props.clickable) return;
  emit('select');
}
</script>
