<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, DatePicker, FileUpload, PinInput, ToggleGroup } from '@monok-style/vue';
import { formText, STYLES, useLog } from '../log';

const { log, add } = useLog();
const align = ref(['left']);
const names = (files: File[]) => add(`files:${files.map((file) => file.name).join('+') || 'none'}`);
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <PinInput name="code" label="Code" :length="4" required @complete="add(`done:${$event}`)" />
    <ToggleGroup label="Style" multiple :items="STYLES" @update:model-value="add(`style:${$event.join('+')}`)" />
    <ToggleGroup v-model="align" label="Align" required :items="[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]" />
    <DatePicker name="day" label="Day" default-value="2026-12-24" min="2026-12-10" max="2027-02-20" :week-start="1" :is-date-disabled="(date: string) => date === '2026-12-25'" @update:model-value="add(`day:${$event}`)" />
    <DatePicker label="Empty" description="Any day" />
    <FileUpload name="files" label="Files" :max-files="2" :max-size="1000" :accept="['.txt', 'image/*']" @change="names" />
    <MkButton type="submit">Submit</MkButton>
    <MkButton type="reset">Reset</MkButton>
    <output data-testid="log">{{ log }}</output>
  </form>
</template>
