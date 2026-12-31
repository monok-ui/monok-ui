<template>
  <mk-provider :design="design" :mode="mode" :locale="locale">
    <view data-testid="scene" :class="['scene', 'scene-' + design]" :style="'direction: ' + dir">
      <block v-if="scene === 'controls'">
        <mk-button @press="add('press')">Send</mk-button>
        <mk-button variant="surface" :action="save" done-label="Saved">Save</mk-button>
        <mk-button disabled @press="add('never')">Off</mk-button>
        <mk-checkbox label="Accept terms" description="Needed to continue" @change="add('terms:' + $event)" />
        <mk-switch label="Alerts" default-checked @change="add('alerts:' + $event)" />
        <mk-input v-model="email" label="Email" clearable />
        <mk-input label="Broken" error="Enter a name" />
      </block>
      <block v-if="scene === 'select'">
        <mk-select label="Fruit" :items="fruit" @change="add($event)" />
      </block>
      <block v-if="scene === 'combobox'">
        <mk-combobox label="Fruit" :items="fruit" @change="add($event || 'empty')" />
      </block>
      <block v-if="scene === 'menu'">
        <mk-dropdown-menu label="Project" :items="menu" @select="add($event)">
          <template #trigger><mk-button>Actions</mk-button></template>
        </mk-dropdown-menu>
      </block>
      <block v-if="scene === 'popover'">
        <mk-popover label="Filters">
          <template #trigger><mk-button>Filters</mk-button></template>
          <mk-select label="Fruit" :items="fruit" />
        </mk-popover>
      </block>
      <block v-if="scene === 'tooltip'">
        <view style="height: 80px" />
        <mk-tooltip content="Copies the link" :duration-ms="900"><mk-button>Copy</mk-button></mk-tooltip>
      </block>
      <block v-if="scene === 'dialog'">
        <mk-dialog
          v-model:open="open"
          title="Invite a teammate"
          description="They get an email."
          @open-change="(next, reason) => add(next + ':' + (reason || ''))"
        >
          <template #trigger><mk-button>Invite</mk-button></template>
          <mk-select label="Role" :items="fruit" />
          <template #footer><mk-button @press="open = false">Send invite</mk-button></template>
        </mk-dialog>
      </block>
      <block v-if="scene === 'tabs'">
        <mk-tabs v-model="tab" label="Account" :items="tabs">
          <text v-if="tab === 'three'">Third panel</text>
        </mk-tabs>
      </block>
      <block v-if="scene === 'toast'">
        <mk-button @press="short">Short</mk-button>
        <mk-button @press="archive">With action</mk-button>
      </block>
      <mobile-scenes v-else-if="!knownScenes.has(scene)" :scene="scene" :add="add" />
      <view data-testid="log">{{ entries.join('|') }}</view>
    </view>
    <mk-toaster />
  </mk-provider>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { toast } from '@monok-ui/mp/sfc/toast';
import MobileScenes from '../../scenes/mobile.vue';

const knownScenes = new Set(['controls', 'select', 'combobox', 'menu', 'popover', 'tooltip', 'dialog', 'tabs', 'toast']);

const scene = ref('');
const design = ref<'solid' | 'glass'>('solid');
const mode = ref<'light' | 'dark'>('light');
const locale = ref('en-US');
const dir = ref<'ltr' | 'rtl'>('ltr');
const entries = ref<string[]>([]);
const email = ref('');
const open = ref(false);
const tab = ref('one');
const add = (entry: string) => entries.value.push(entry);
const save = () => new Promise<void>((done) => setTimeout(done, 400));
const fruit = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));
const menu = [
  { id: 'edit', label: 'Edit' },
  { id: 'archive', label: 'Archive', disabled: true },
  { type: 'separator' as const },
  { id: 'delete', label: 'Delete', destructive: true },
];
const tabs = [
  { value: 'one', label: 'One', content: 'First panel' },
  { value: 'two', label: 'Two', content: 'Second panel', disabled: true },
  { value: 'three', label: 'Three' },
];
const short = () => {
  toast.success('Saved', { durationMs: 500 });
};
const archive = () => {
  toast('Archived', { durationMs: 0, action: { label: 'Undo', onClick: () => add('undo') } });
};

onLoad((query) => {
  scene.value = query?.scene ?? 'controls';
  design.value = query?.design === 'glass' ? 'glass' : 'solid';
  mode.value = query?.mode === 'dark' ? 'dark' : 'light';
  locale.value = query?.locale ?? 'en-US';
  dir.value = query?.dir === 'rtl' ? 'rtl' : 'ltr';
});
</script>

<style>
.scene {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  box-sizing: border-box;
  min-height: 100vh;
  padding: 24px;
  background: var(--mk-solid-canvas);
  color: var(--mk-solid-fg-primary);
}
.scene-glass {
  background: var(--mk-glass-canvas);
  color: var(--mk-glass-fg-primary);
}
.scene > .mk-field,
.scene > mk-select,
.scene > mk-input,
.scene > mk-combobox {
  width: 280px;
}
</style>
