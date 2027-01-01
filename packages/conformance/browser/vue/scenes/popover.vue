<script setup lang="ts">
import { Button, Popover, Select } from '@monok-style/vue';
import { FRUIT } from '../log';
</script>

<template>
  <div>
    <Popover>
      <template #trigger><Button>Filters</Button></template>
      <template #default="{ close }">
        <div>
          <Select label="Fruit" :items="FRUIT" />
          <button type="button" @click="close">Done</button>
        </div>
      </template>
    </Popover>
    <Popover>
      <template #trigger>Plain text trigger</template>
      Text only
    </Popover>
    <button type="button">After</button>
  </div>
</template>
