<script setup lang="ts">
import { Button, Tooltip } from '@monok-style/vue';
</script>

<template>
  <div style="overflow: hidden; height: 40px">
    <Tooltip content="Copies the link" :open-delay-ms="50">
      <Button>Copy</Button>
    </Tooltip>
  </div>
</template>
