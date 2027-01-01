import { createApp, h, ref } from 'vue';
import '@monok-ui/liquid-glass/styles.css';
import '@monok-ui/sculpted-solid/styles.css';
import {
  Theme as GlassTheme,
  Button as GlassButton,
  Dialog as GlassDialog,
  Select as GlassSelect,
  Tabs as GlassTabs,
} from '@monok-ui/liquid-glass/vue';
import {
  Theme as SolidTheme,
  Button as SolidButton,
  Dialog as SolidDialog,
  Select as SolidSelect,
  Tabs as SolidTabs,
} from '@monok-ui/sculpted-solid/vue';

const params = new URLSearchParams(location.search);
const only = params.get('only');
const mode = (params.get('mode') === 'dark' ? 'dark' : 'light') as 'light' | 'dark';
const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];
const tabItems = [
  { value: 'one', label: 'One', content: 'First tab' },
  { value: 'two', label: 'Two', content: 'Second tab' },
];

createApp({
  setup() {
    const glassOpen = ref(false);
    const solidOpen = ref(false);
    return () =>
      h('div', { style: 'display:flex;gap:24px;flex-wrap:wrap' }, [
        only !== 'solid'
          ? h('section', { id: 'glass-section' }, [
              h(GlassTheme, { mode }, () => [
                h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, [
                  h(GlassButton, { 'data-testid': 'glass-button', variant: 'primary', onClick: () => (glassOpen.value = true) }, () => 'Open Glass'),
                  h(GlassTabs, { defaultValue: 'one', items: tabItems }),
                  h(GlassSelect, { label: 'Glass choice', items, defaultValue: 'a' }),
                  h(
                    GlassDialog,
                    {
                      open: glassOpen.value,
                      'onUpdate:open': (v: boolean) => (glassOpen.value = v),
                      title: 'Glass Dialog',
                      description: 'Liquid Glass modal',
                      'data-testid': 'glass-dialog',
                    },
                    {
                      default: () => [
                        h('p', 'Inside Liquid Glass'),
                        h(GlassButton, { variant: 'surface', onClick: () => (solidOpen.value = true) }, () => 'Open Solid on top'),
                      ],
                    }
                  ),
                ]),
              ]),
            ])
          : null,
        only !== 'glass'
          ? h('section', { id: 'solid-section' }, [
              h(SolidTheme, { mode }, () => [
                h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, [
                  h(SolidButton, { 'data-testid': 'solid-button', variant: 'primary', onClick: () => (solidOpen.value = true) }, () => 'Open Solid'),
                  h(SolidTabs, { defaultValue: 'one', items: tabItems }),
                  h(SolidSelect, { label: 'Solid choice', items, defaultValue: 'a' }),
                  h(
                    SolidDialog,
                    {
                      open: solidOpen.value,
                      'onUpdate:open': (v: boolean) => (solidOpen.value = v),
                      title: 'Solid Dialog',
                      description: 'Sculpted Solid modal',
                      'data-testid': 'solid-dialog',
                    },
                    { default: () => h('p', 'Inside Sculpted Solid') }
                  ),
                ]),
              ]),
            ])
          : null,
      ]);
  },
}).mount('#app');
