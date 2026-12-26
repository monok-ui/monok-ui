<script setup lang="ts">
import { MkButton, MkPopover, MkSelect } from '@monok-ui/vue';
import { FRUIT } from '../log';
</script>

<template>
  <div>
    <MkPopover>
      <template #trigger><MkButton>Filters</MkButton></template>
      <template #default="{ close }">
        <div>
          <MkSelect label="Fruit" :items="FRUIT" />
          <button type="button" @click="close">Done</button>
        </div>
      </template>
    </MkPopover>
    <MkPopover>
      <template #trigger>Plain text trigger</template>
      Text only
    </MkPopover>
    <button type="button">After</button>
  </div>
</template>
