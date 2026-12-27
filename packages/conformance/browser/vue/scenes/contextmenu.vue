<script setup lang="ts">
import { MkContextMenu } from '@monok-ui/vue';
import { FILE_MENU, SUBMENU_ITEMS, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <div>
    <MkContextMenu :items="FILE_MENU" @select="add($event.id)">
      <div style="width: 400px; height: 200px; padding: 20px; border: 1px solid">
        <a href="#opened" style="color: inherit">report.pdf</a>
      </div>
    </MkContextMenu>
    <MkContextMenu :items="SUBMENU_ITEMS" label="File options" @select="add($event.id)">
      <div data-testid="submenu-area" style="width: 400px; height: 120px; margin-top: 16px; padding: 20px; border: 1px solid">
        <button type="button">folder.zip</button>
      </div>
    </MkContextMenu>
    <button type="button">After</button>
    <output data-testid="log">{{ log }}</output>
  </div>
</template>
