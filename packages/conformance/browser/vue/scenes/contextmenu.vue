<script setup lang="ts">
import { MkContextMenu } from '@monok-ui/vue';
import { FILE_MENU, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <MkContextMenu :items="FILE_MENU" @select="add($event.id)">
      <div style="width: 400px; height: 200px; padding: 20px; border: 1px solid">
        <a href="#opened" style="color: inherit">report.pdf</a>
      </div>
    </MkContextMenu>
    <button type="button">After</button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
