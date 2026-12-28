<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkMessage, MkMessageBar, MkMessageList } from '@monok-ui/vue';
import { useLog } from '../log';

const { log, add } = useLog();
const typing = ref(false);
const draft = ref('');
const extra = ref<string[]>([]);
const seeds = Array.from({ length: 6 }, (_, idx) => idx);
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px; max-width: 420px; padding: 16px">
    <div style="display: flex; gap: 8px">
      <MkButton variant="surface" size="sm" @click="extra.push(`Extra message ${extra.length + 1}`)">
        Add message
      </MkButton>
      <MkButton variant="surface" size="sm" @click="typing = !typing">
        Toggle typing
      </MkButton>
    </div>
    <MkMessageList
      aria-label="Team chat"
      :typing="typing"
      style="height: 220px; border: 1px solid var(--mk-glass-hairline, var(--mk-solid-border)); border-radius: 18px"
    >
      <MkMessage from="other" author="Ada" avatar="A">Hello there</MkMessage>
      <MkMessage from="other" author="Ada" avatar="A" time="09:40">Want to review the notes?</MkMessage>
      <MkMessage from="me">Yes, sending them now.</MkMessage>
      <MkMessage from="me" time="09:41" status="Read">Just pushed the update.</MkMessage>
      <MkMessage
        v-for="idx in seeds"
        :key="`seed-${idx}`"
        :from="idx % 2 === 0 ? 'other' : 'me'"
        :author="idx % 2 === 0 ? 'Ada' : undefined"
      >
        Message line {{ idx + 1 }}
      </MkMessage>
      <MkMessage v-for="(text, idx) in extra" :key="`extra-${idx}`" from="other" author="Ada">
        {{ text }}
      </MkMessage>
    </MkMessageList>
    <MkMessageBar placeholder="Write a message" @send="add(`send:${$event}`)">
      <template #leading>
        <MkButton variant="ghost" size="sm" aria-label="Attach">+</MkButton>
      </template>
    </MkMessageBar>
    <MkMessageBar
      placeholder="Controlled message"
      v-model="draft"
      @send="add(`csend:${$event}`); draft = ''"
    />
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
