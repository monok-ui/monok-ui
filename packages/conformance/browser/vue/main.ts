import { createApp, defineAsyncComponent, h } from 'vue';
import '@monok-style/styles.css';
import { enableGlassMotion } from '@monok-style/motion';
import { Toaster, Theme } from '@monok-style/vue';

const scenes = import.meta.glob('./scenes/*.vue');
const params = new URLSearchParams(location.search);
const design = params.get('design') ?? 'solid';
if (design === 'glass') enableGlassMotion();
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
const load = scenes[`./scenes/${params.get('scene') ?? 'button'}.vue`];
if (!load) throw new Error(`No Vue scene named ${params.get('scene')}`);
const Scene = defineAsyncComponent(load as never);

createApp({
  render: () => {
    const mode = (params.get('mode') as 'light' | 'dark') ?? 'light';
    const preset = params.get('preset') ?? undefined;
    return h(Theme, { preset, mode }, () => [
      h('div', {
        class: `mk-${design}`,
        'data-mode': mode,
        'data-preset': preset,
        style: { background: `var(--mk-${design}-canvas)`, color: `var(--mk-${design}-fg-primary)` },
      }, [h('section', [h(Scene)]), h(Toaster)]),
    ]);
  },
}).mount('#root');
