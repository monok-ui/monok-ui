<script setup lang="ts">
withDefaults(
  defineProps<{
    email: string;
    role: string;
    invitedBy?: string;
    expiresAt?: string;
    status?: 'pending' | 'accepted' | 'expired';
    showResend?: boolean;
    showRevoke?: boolean;
  }>(),
  { status: 'pending', showResend: true, showRevoke: true }
);

const emit = defineEmits<{
  resend: [email: string];
  revoke: [email: string];
}>();
</script>

<template>
  <article class="mk-cm-invite" :data-status="status">
    <div class="mk-cm-invite-main">
      <span class="mk-cm-invite-email">{{ email }}</span>
      <span class="mk-cm-invite-meta">
        <span>{{ role }}</span>
        <span v-if="invitedBy">Invited by {{ invitedBy }}</span>
        <span v-if="expiresAt">Expires {{ expiresAt }}</span>
      </span>
    </div>
    <div class="mk-cm-invite-controls">
      <span class="mk-cm-invite-badge" :data-status="status">{{ status }}</span>
      <button
        v-if="status !== 'accepted' && showResend"
        type="button"
        class="mk-cm-invite-btn"
        @click="emit('resend', email)"
      >
        Resend
      </button>
      <button
        v-if="status !== 'accepted' && showRevoke"
        type="button"
        class="mk-cm-invite-btn"
        data-tone="danger"
        @click="emit('revoke', email)"
      >
        Revoke
      </button>
    </div>
  </article>
</template>

<style src="./member-invite-row.css"></style>
