import { createApp, defineAsyncComponent, h } from 'vue';
import '@monok-ui/vue/styles.css';
import { MkToaster, MonokProvider } from '@monok-ui/vue';

const scenes = import.meta.glob('./scenes/*.vue');
const params = new URLSearchParams(location.search);
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';
const load = scenes[`./scenes/${params.get('scene') ?? 'button'}.vue`];
if (!load) throw new Error(`No Vue scene named ${params.get('scene')}`);
const Scene = defineAsyncComponent(load as never);

createApp({
  render: () =>
    h(
      MonokProvider,
      {
        preset: params.get('preset') ?? 'crisp',
        mode: params.get('mode') ?? 'light',
        style: { background: 'var(--mk-solid-canvas)', color: 'var(--mk-solid-fg-primary)' },
      },
      () => [h('section', [h(Scene)]), h(MkToaster)]
    ),
}).mount('#root');
