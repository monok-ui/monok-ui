import { createApp, h } from 'vue';
import { MonokProvider, MkButton as OldButton, MkDialog as OldDialog, MkSelect as OldSelect, MkTabs as OldTabs } from '@monok-ui/vue';
import { Theme, Button as NewButton, Dialog as NewDialog, Select as NewSelect, Tabs as NewTabs } from '../../../styles/liquid-glass/src/vue/index.js';
import '@monok-ui/design-liquid-glass/tokens.css';
import '@monok-ui/design-liquid-glass/material.css';
import '@monok-ui/design-liquid-glass/field.css';
import '@monok-ui/design-liquid-glass/button.css';
import '@monok-ui/design-liquid-glass/dialog.css';
import '@monok-ui/design-liquid-glass/select.css';
import '@monok-ui/design-liquid-glass/tabs.css';
import '../../../styles/liquid-glass/src/shared/tokens.css';
import '../../../styles/liquid-glass/src/shared/material.css';
import '../../../styles/liquid-glass/src/shared/field.css';
import '../../../styles/liquid-glass/src/shared/button.css';
import '../../../styles/liquid-glass/src/shared/dialog.css';
import '../../../styles/liquid-glass/src/shared/select.css';
import '../../../styles/liquid-glass/src/shared/tabs.css';

const items = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];
const tabs = [
  { value: 'overview', label: 'Overview', content: 'Overview panel content.' },
  { value: 'details', label: 'Details', content: 'Details panel content.' },
  { value: 'history', label: 'History', content: 'History panel content.' },
];

const mode = new URLSearchParams(location.search).get('mode') === 'dark' ? 'dark' : 'light';
const openKind = new URLSearchParams(location.search).get('open');

createApp({
  render() {
    return h('div', { class: 'grid' }, [
      h('div', { class: 'col', id: 'old' }, [
        h('h2', 'OLD (@monok-ui/vue + design-liquid-glass)'),
        h(MonokProvider, { design: 'glass', preset: 'frost', mode }, {
          default: () => [
            h('div', { class: 'row' }, [
              h(OldButton, { variant: 'primary' }, { default: () => 'Primary' }),
              h(OldButton, { variant: 'surface' }, { default: () => 'Surface' }),
              h(OldButton, { variant: 'ink' }, { default: () => 'Ink' }),
              h(OldButton, { variant: 'danger' }, { default: () => 'Danger' }),
              h(OldButton, { variant: 'ghost' }, { default: () => 'Ghost' }),
              h(OldButton, { size: 'sm' }, { default: () => 'Sm' }),
              h(OldButton, { size: 'lg' }, { default: () => 'Lg' }),
              h(OldButton, { disabled: true }, { default: () => 'Disabled' }),
            ]),
            h('div', { class: 'row' }, [h(OldTabs, { defaultValue: 'overview', items: tabs })]),
            h('div', { class: 'row' }, [h(OldSelect, { label: 'Fruit', items, defaultValue: 'apple', open: openKind === 'select' ? true : undefined })]),
            h('div', { class: 'row' }, [
              h(OldDialog, { title: 'Old Dialog', description: 'Comparing styles side by side.', open: openKind === 'dialog-old' ? true : undefined }, {
                trigger: () => h(OldButton, { variant: 'surface' }, { default: () => 'Open Dialog' }),
                default: () => 'Dialog body text.',
                footer: () => h(OldButton, {}, { default: () => 'Confirm' }),
              }),
            ]),
          ],
        }),
      ]),
      h('div', { class: 'col', id: 'new' }, [
        h('h2', 'NEW (@monok-ui/liquid-glass/vue)'),
        h(Theme, { preset: 'frost', mode }, {
          default: () => [
            h('div', { class: 'row' }, [
              h(NewButton, { variant: 'primary' }, { default: () => 'Primary' }),
              h(NewButton, { variant: 'surface' }, { default: () => 'Surface' }),
              h(NewButton, { variant: 'ink' }, { default: () => 'Ink' }),
              h(NewButton, { variant: 'danger' }, { default: () => 'Danger' }),
              h(NewButton, { variant: 'ghost' }, { default: () => 'Ghost' }),
              h(NewButton, { size: 'sm' }, { default: () => 'Sm' }),
              h(NewButton, { size: 'lg' }, { default: () => 'Lg' }),
              h(NewButton, { disabled: true }, { default: () => 'Disabled' }),
            ]),
            h('div', { class: 'row' }, [h(NewTabs, { defaultValue: 'overview', items: tabs })]),
            h('div', { class: 'row' }, [h(NewSelect, { label: 'Fruit', items, defaultValue: 'apple', open: openKind === 'select' ? true : undefined })]),
            h('div', { class: 'row' }, [
              h(NewDialog, { title: 'New Dialog', description: 'Comparing styles side by side.', open: openKind === 'dialog-new' ? true : undefined }, {
                trigger: () => h(NewButton, { variant: 'surface' }, { default: () => 'Open Dialog' }),
                default: () => 'Dialog body text.',
                footer: () => h(NewButton, {}, { default: () => 'Confirm' }),
              }),
            ]),
          ],
        }),
      ]),
    ]);
  },
}).mount('#app');
