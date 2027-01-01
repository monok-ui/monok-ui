import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/track-list/styles.css';
import { TrackList } from '@monok-ui/track-list/react';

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
  { id: '1', title: 'Midnight', artist: 'Ada', duration: 194, cover: <img src={coverUrl} alt="" /> },
  { id: '2', title: 'Harbor', artist: 'Kai', duration: 221, cover: <img src={coverUrl} alt="" /> },
  { id: '3', title: 'Drift', artist: 'Ren', duration: 165, cover: <img src={coverUrl} alt="" /> },
];

function App() {
  const [currentId, setCurrentId] = React.useState('1');
  const [playing, setPlaying] = React.useState(true);
  const [log, setLog] = React.useState<string[]>([]);
  const press = (id: string) => {
    setLog((entries) => [...entries, id]);
    if (id === currentId) {
      setPlaying((p) => !p);
    } else {
      setCurrentId(id);
      setPlaying(true);
    }
  };
  return (
    <div className="content" style={{ display: 'grid', gap: 24, padding: 16, background: bg }}>
      <TrackList
        data-testid="list"
        aria-label="Queue"
        tracks={tracks}
        currentId={currentId}
        playing={playing}
        mode={mode}
        tone={tone}
        onTrackPress={press}
      />
      <div style={{ padding: 12, background: '#0C0B0E' }}>
        <TrackList
          data-testid="list-second"
          aria-label="Second queue"
          tracks={tracks}
          currentId="2"
          playing={false}
          mode="dark"
          tone="jade"
          onTrackPress={() => {}}
        />
      </div>
      <output data-testid="log" style={{ color: fg }}>{log.join('|')}</output>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
