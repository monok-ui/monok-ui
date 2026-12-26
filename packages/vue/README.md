# @monok-ui/vue

Vue 3 components and machine composables for Monok UI built on `@monok-ui/core` and styled with the Sculpted Solid design pack.

The twelve components on the docs site (`Button`, `Checkbox`, `Combobox`, `Dialog`, `DropdownMenu`, `Input`, `Popover`, `Select`, `Switch`, `Tabs`, `Toast`, `Tooltip`) are tested on real browsers. Everything else in this package is experimental.

## Install

```sh
pnpm add @monok-ui/vue
```

Peer dependency: `vue >=3.5.0`.

## Example

Import `@monok-ui/vue/styles.css` once at your app entry and wrap your app in `MonokProvider`.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { MkButton, MkSelect, MonokProvider } from '@monok-ui/vue';
import '@monok-ui/vue/styles.css';

const role = ref('editor');
const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];

const save = () => new Promise<void>((resolve) => setTimeout(resolve, 900));
</script>

<template>
  <MonokProvider>
    <MkSelect v-model="role" label="Role" :items="roles" />
    <MkButton :action="save" done-label="Saved">Save changes</MkButton>
  </MonokProvider>
</template>
```

## Documentation

Full guides and component docs: https://monok-ui.github.io

## License

MIT
