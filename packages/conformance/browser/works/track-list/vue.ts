import { createApp, defineComponent, h, ref } from 'vue';
import '@monok-ui/track-list/styles.css';
import { TrackList } from '@monok-ui/track-list/vue';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';
const coverUrl =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1e293b"/><circle cx="40" cy="40" r="24" fill="#38bdf8"/></svg>'
  );

const tracks = [
  { id: '1', title: 'Midnight', artist: 'Ada', duration: 194, cover: coverUrl },
  { id: '2', title: 'Harbor', artist: 'Kai', duration: 221, cover: coverUrl },
  { id: '3', title: 'Drift', artist: 'Ren', duration: 165, cover: coverUrl },
];

createApp(defineComponent({
  setup() {
    const currentId = ref('1');
    const playing = ref(true);
    const log = ref<string[]>([]);
    const press = (id: string) => {
      log.value.push(id);
      if (id === currentId.value) {
        playing.value = !playing.value;
      } else {
        currentId.value = id;
        playing.value = true;
      }
    };
    return () => h('div', { class: 'content', style: { display: 'grid', gap: '24px', padding: '16px', background: bg } }, [
      h(TrackList, {
        'data-testid': 'list',
        'aria-label': 'Queue',
        tracks,
        currentId: currentId.value,
        playing: playing.value,
        mode,
        tone,
        onTrackPress: press,
      }),
      h('div', { style: { padding: '12px', background: '#0C0B0E' } }, [
        h(TrackList, {
          'data-testid': 'list-second',
          'aria-label': 'Second queue',
          tracks,
          currentId: '2',
          playing: false,
          mode: 'dark',
          tone: 'jade',
          onTrackPress: () => {},
        }),
      ]),
      h('output', { 'data-testid': 'log', style: { color: fg } }, log.value.join('|')),
    ]);
  },
})).mount('#root');
