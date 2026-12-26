<script setup lang="ts">
import { MkButton, MkCheckbox, MkSwitch } from '@monok-ui/vue';
import { formText, useLog } from '../log';

const { log, add } = useLog();
</script>

<template>
  <form @submit.prevent="add(formText($event))">
    <MkCheckbox name="terms" required label="Accept terms" description="Needed to continue" />
    <MkCheckbox label="Everything" default-checked="indeterminate" />
    <MkSwitch name="alerts" label="Alerts" default-checked />
    <MkButton type="submit">Submit</MkButton>
    <MkButton type="reset">Reset</MkButton>
    <output data-testid="log">{{ log }}</output>
  </form>
</template>
