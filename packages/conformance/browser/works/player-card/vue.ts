import { createApp, defineComponent, h, ref } from 'vue';
import '@monok-ui/player-card/styles.css';
import { PlayerCard } from '@monok-ui/player-card/vue';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const widthParam = params.get('width');
const boxWidth = widthParam ? Number(widthParam) : 560;
const useCustomLabels = params.has('labels');
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));
const coverUrl =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#1e293b"/><circle cx="60" cy="60" r="36" fill="#38bdf8"/></svg>'
  );

createApp(defineComponent({
  setup() {
    const playing = ref(false);
    const position = ref(20);
    const log = ref<string[]>([]);
    const add = (entry: string) => log.value.push(entry);
    const labels = useCustomLabels
      ? { nowPlaying: 'Wiedergabe', play: 'Abspielen', pause: 'Pause', previous: 'Zurück', next: 'Weiter', seek: 'Position wählen' }
      : undefined;
    const formatValueText = useCustomLabels ? (v: number, d: number) => `${Math.round(v)} von ${Math.round(d)} s` : undefined;

    return () => h('div', { class: 'content', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '24px', padding: '16px', background: bg } }, [
      h('div', { style: { width: `${boxWidth}px`, maxWidth: '100%' } }, [
        h(PlayerCard, {
          'data-testid': 'player',
          'aria-label': 'Primary player',
          title: 'Midnight Signal',
          subtitle: 'Ada · Night Lines',
          cover: coverUrl,
          playing: playing.value,
          'onUpdate:playing': (next: boolean) => { playing.value = next; add(next ? 'play' : 'pause'); },
          position: position.value,
          duration: 100,
          onSeek: (s: number) => { position.value = s; add('seek'); },
          peaks,
          showPrevious: true,
          showNext: true,
          onPrevious: () => add('prev'),
          onNext: () => add('next'),
          labels,
          formatValueText,
          mode,
          tone,
        }),
      ]),
      h('div', { style: { width: '560px', maxWidth: '100%', boxSizing: 'border-box', padding: '12px', background: '#0C0B0E' } }, [
        h(PlayerCard, {
          'data-testid': 'player-second',
          'aria-label': 'Secondary player',
          title: 'Harbor Echo',
          subtitle: 'Kai · Still Water',
          cover: coverUrl,
          playing: true,
          position: 60,
          duration: 100,
          peaks,
          mode: 'dark',
          tone: 'jade',
        }),
      ]),
      h('output', { 'data-testid': 'log', style: { color: fg } }, log.value.join('|')),
    ]);
  },
})).mount('#root');
