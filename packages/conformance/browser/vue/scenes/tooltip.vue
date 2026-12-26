<script setup lang="ts">
import { MkButton, MkTooltip } from '@monok-ui/vue';
</script>

<template>
  <div style="overflow: hidden; height: 40px">
    <MkTooltip content="Copies the link" :open-delay-ms="50">
      <MkButton>Copy</MkButton>
    </MkTooltip>
  </div>
</template>
