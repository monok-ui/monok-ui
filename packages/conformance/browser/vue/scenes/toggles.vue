<script setup lang="ts">
import { Button, Checkbox, Switch } from '@monok-style/vue';
import { formText, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <Checkbox name="terms" required label="Accept terms" description="Needed to continue" />
    <Checkbox label="Everything" default-checked="indeterminate" />
    <Switch name="alerts" label="Alerts" default-checked />
    <Button type="submit">Submit</Button>
    <Button type="reset">Reset</Button>
    <output data-testid="log">{{ log }}</output>
  </form>
</template>
