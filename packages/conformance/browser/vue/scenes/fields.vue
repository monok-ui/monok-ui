<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, NumberInput, RadioGroup, Slider, Textarea } from '@monok-style/vue';
import { formText, PLANS, useLog } from '../log';

const { log, add } = useLog();
const guests = ref<number | null>(2);
const stay = (next: string) => add(`fixed:${next}`);
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <Textarea name="note" label="Note" description="For the kitchen" :max-length="60" default-value="Hi" />
    <Textarea label="Reply" error="Write something" />
    <RadioGroup name="plan" label="Plan" required :items="PLANS" @update:model-value="add($event)" />
    <RadioGroup label="Fixed" :items="PLANS" model-value="free" @update:model-value="stay" />
    <Slider name="volume" label="Volume" show-value :step="5" :default-value="40" :format-value="(v: number) => `${v}%`" @commit="add(`commit:${$event}`)" />
    <NumberInput v-model="guests" name="guests" label="Guests" :min="1" :max="12" />
    <NumberInput name="price" label="Price" :step="0.1" :default-value="0.1" decimal-separator="," />
    <MkButton type="submit">Submit</MkButton>
    <MkButton type="reset">Reset</MkButton>
    <output data-testid="log">{{ log }}</output>
    <output data-testid="guests">{{ guests }}</output>
  </form>
</template>
