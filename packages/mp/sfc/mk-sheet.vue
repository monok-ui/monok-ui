<template>
  <!--
    Single page-level OverlayHost wrapper respecting WeChat's hard constraint:
    at most ONE <page-container> per page. Queue concurrent sheets through
    createMpOverlayHost() and bind its snapshot props here.
  -->
  <!-- #ifdef MP-WEIXIN -->
  <page-container
    :show="hostVisible"
    :overlay="true"
    :round="true"
    position="bottom"
    :close-on-slide-down="allowInteractiveDismiss"
    :duration="duration"
    @beforeleave="handleBeforeLeave"
    @clickoverlay="handleOverlayTap"
  >
    <view :class="panelClass">
      <view v-if="showHandle" class="mk-sheet__handle" />
      <slot />
    </view>
  </page-container>
  <!-- #endif -->

  <!-- #ifndef MP-WEIXIN -->
  <view v-if="hostVisible" class="mk-sheet__backdrop" @tap="handleOverlayTap">
    <view :class="panelClass" @tap.stop>
      <view v-if="showHandle" class="mk-sheet__handle" />
      <slot />
    </view>
  </view>
  <!-- #endif -->
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { MpOverlayDismissReason, MpOverlayHostSnapshot } from '@monok-ui/mp/overlay-host';
import { createMpOverlayHost } from '@monok-ui/mp/overlay-host';

export interface MkSheetProps {
  designId?: string;
  overlayId: string;
  open: boolean;
  /** Optional page-level OverlayHost instance; recommended when multiple sheets share a page. */
  host?: ReturnType<typeof createMpOverlayHost>;
  allowInteractiveDismiss?: boolean;
  showHandle?: boolean;
  duration?: number;
}

const props = withDefaults(defineProps<MkSheetProps>(), {
  designId: 'solid',
  host: undefined,
  allowInteractiveDismiss: true,
  showHandle: true,
  duration: 280,
});

const emit = defineEmits<{
  (e: 'request-close', payload: { reason: MpOverlayDismissReason; presentationId: number }): void;
  (e: 'will-dismiss', presentationId: number): void;
  (e: 'did-dismiss', presentationId: number): void;
  (e: 'update:open', value: boolean): void;
}>();

const fallbackHost = createMpOverlayHost();
const activeHost = computed(() => props.host ?? fallbackHost);
const snapshot = ref<MpOverlayHostSnapshot>(activeHost.value.getSnapshot());
let activePresentationId: number | null = null;
let unsubscribe: (() => void) | null = null;

function bindHost(host: ReturnType<typeof createMpOverlayHost>) {
  unsubscribe?.();
  snapshot.value = host.getSnapshot();
  unsubscribe = host.subscribe((next) => {
    snapshot.value = next;
  });
}

watch(activeHost, (host) => bindHost(host), { immediate: true });

const hostVisible = computed(
  () => snapshot.value.showPageContainer && snapshot.value.activeOverlayId === props.overlayId
);

const panelClass = computed(() =>
  [`mk-${props.designId}-sheet__panel`, `mk-${props.designId}-dialog__panel`].join(' ')
);

function syncOpen(isOpen: boolean) {
  if (isOpen) {
    if (activePresentationId === null || snapshot.value.activeOverlayId !== props.overlayId) {
      activePresentationId = activeHost.value.present({
        id: props.overlayId,
        allowInteractiveDismiss: props.allowInteractiveDismiss,
        onRequestClose: (reason, presentationId) => {
          emit('request-close', { reason, presentationId });
          if (props.allowInteractiveDismiss) {
            emit('update:open', false);
          }
        },
        onWillDismiss: (presentationId) => emit('will-dismiss', presentationId),
        onDidDismiss: (presentationId) => {
          if (activePresentationId === presentationId) {
            activePresentationId = null;
          }
          emit('did-dismiss', presentationId);
        },
      });
    }
  } else if (activePresentationId !== null) {
    const idToClose = activePresentationId;
    activePresentationId = null;
    activeHost.value.approveDismiss(idToClose);
  }
}

watch(
  () => props.open,
  (next) => syncOpen(next),
  { immediate: true }
);

function handleBeforeLeave() {
  activeHost.value.handleLeaveAttempt('hardware-back');
}

function handleOverlayTap() {
  activeHost.value.handleLeaveAttempt('backdrop');
}

onBeforeUnmount(() => {
  if (activePresentationId !== null) {
    activeHost.value.approveDismiss(activePresentationId);
    activePresentationId = null;
  }
  unsubscribe?.();
  unsubscribe = null;
});
</script>
