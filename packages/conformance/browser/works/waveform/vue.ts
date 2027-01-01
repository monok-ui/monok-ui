import { createApp, defineComponent, h, ref } from 'vue';
import '@monok-ui/waveform/styles.css';
import { Waveform } from '@monok-ui/waveform/vue';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));

createApp(defineComponent({
  setup() {
    const position = ref(20);
    const blocked = ref(false);
    const log = ref<string[]>([]);
    const add = (entry: string) => log.value.push(entry);
    const stop = (event: Event) => {
      if (!params.has('stop')) return;
      add(event.type);
      event.preventDefault();
    };
    return () => h('div', { class: 'content', style: { display: 'grid', gap: '24px', padding: '16px', background: bg } }, [
      h(Waveform, {
        'data-testid': 'wave',
        'aria-label': 'Position',
        title: 'Drag to seek',
        peaks,
        value: position.value,
        duration: 100,
        disabled: blocked.value,
        mode,
        tone,
        onSeek: (s: number) => { position.value = s; add('seek'); },
        onClick: () => add('click'),
        onPointerdown: stop,
        onKeydown: stop,
      }),
      h('div', { style: { padding: '12px', background: '#0C0B0E' } }, [
        h(Waveform, { 'data-testid': 'wave-second', 'aria-label': 'Second position', peaks, value: 60, duration: 100, mode: 'dark', tone: 'jade' }),
      ]),
      h('input', { type: 'checkbox', 'aria-label': 'Block', checked: blocked.value, onChange: (e: Event) => (blocked.value = (e.target as HTMLInputElement).checked) }),
      h('output', { 'data-testid': 'log', style: { color: fg } }, log.value.join('|')),
      h('div', { style: { height: '1200px' } }),
    ]);
  },
})).mount('#root');
