import { createApp, defineComponent, h, ref } from 'vue';
import '@monok-ui/glow-tile/styles.css';
import { GlowTile } from '@monok-ui/glow-tile/vue';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const icon = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'aria-hidden': 'true' }, [h('circle', { cx: '12', cy: '12', r: '7' })]);

createApp(defineComponent({
  setup() {
    const on = ref(false);
    const secondOn = ref(true);
    return () => h('div', { class: 'content', style: { display: 'flex', gap: '16px', padding: '16px', background: bg } }, [
      h(GlowTile, { 'data-testid': 'tile', label: 'Record', 'aria-pressed': String(on.value), mode, tone, onClick: () => (on.value = !on.value) }, icon),
      h(GlowTile, {
        'data-testid': 'tile-second',
        label: 'Monitor',
        'aria-pressed': String(secondOn.value),
        mode: mode === 'light' ? 'dark' : 'light',
        tone: tone === 'amber' ? 'jade' : 'amber',
        onClick: () => (secondOn.value = !secondOn.value),
      }, icon),
    ]);
  },
})).mount('#root');
