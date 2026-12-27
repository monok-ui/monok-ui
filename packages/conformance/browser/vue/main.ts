import { createApp, defineAsyncComponent, h } from 'vue';
import '@monok-ui/vue/styles.css';
import '@monok-ui/design-liquid-glass/core.css';
import { enableGlassMotion } from '@monok-ui/design-liquid-glass/motion';
import { MkToaster, MonokProvider } from '@monok-ui/vue';

const scenes = import.meta.glob('./scenes/*.vue');
const params = new URLSearchParams(location.search);
const design = params.get('design') ?? 'solid';
if (design === 'glass') enableGlassMotion();
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
const load = scenes[`./scenes/${params.get('scene') ?? 'button'}.vue`];
if (!load) throw new Error(`No Vue scene named ${params.get('scene')}`);
const Scene = defineAsyncComponent(load as never);

createApp({
  render: () =>
    h(
      MonokProvider,
      {
        design,
        preset: params.get('preset') ?? undefined,
        mode: params.get('mode') ?? 'light',
        style: { background: `var(--mk-${design}-canvas)`, color: `var(--mk-${design}-fg-primary)` },
      },
      () => [h('section', [h(Scene)]), h(MkToaster)]
    ),
}).mount('#root');
