<script setup lang="ts">
import { ContextMenu } from '@monok-style/vue';
import { FILE_MENU, SUBMENU_ITEMS, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <ContextMenu :items="FILE_MENU" @select="add($event.id)">
      <div style="width: 400px; height: 200px; padding: 20px; border: 1px solid">
        <a href="#opened" style="color: inherit">report.pdf</a>
      </div>
    </ContextMenu>
    <ContextMenu :items="SUBMENU_ITEMS" label="File options" @select="add($event.id)">
      <div data-testid="submenu-area" style="width: 400px; height: 120px; margin-top: 16px; padding: 20px; border: 1px solid">
        <button type="button">folder.zip</button>
      </div>
    </ContextMenu>
    <button type="button">After</button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
