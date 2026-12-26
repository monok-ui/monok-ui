<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    posixCommand: string;
    powershellCommand: string;
    defaultShell?: 'posix' | 'powershell';
  }>(),
  { defaultShell: 'posix' }
);

const shell = ref<'posix' | 'powershell'>(props.defaultShell);
const cmd = computed(() =>
  shell.value === 'powershell' ? props.powershellCommand : props.posixCommand
);
</script>

<template>
  <article class="mk-cm-cli">
    <header class="mk-cm-cli-head">
      <span class="mk-cm-cli-title">{{ title }}</span>
      <div role="tablist" aria-label="Shell" class="mk-cm-cli-tabs">
        <button
          type="button"
          role="tab"
          :aria-selected="shell === 'posix'"
          class="mk-cm-cli-tab"
          @click="shell = 'posix'"
        >
          POSIX
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="shell === 'powershell'"
          class="mk-cm-cli-tab"
          @click="shell = 'powershell'"
        >
          PowerShell
        </button>
      </div>
    </header>
    <pre class="mk-cm-cli-code"><code>{{ cmd }}</code></pre>
  </article>
</template>
