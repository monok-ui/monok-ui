import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/player-card/styles.css';
import { PlayerCard } from '@monok-ui/player-card/react';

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

function App() {
  const [playing, setPlaying] = React.useState(false);
  const [position, setPosition] = React.useState(20);
  const [log, setLog] = React.useState<string[]>([]);
  const add = (entry: string) => setLog((entries) => [...entries, entry]);
  const labels = useCustomLabels
    ? { nowPlaying: 'Wiedergabe', play: 'Abspielen', pause: 'Pause', previous: 'Zurück', next: 'Weiter', seek: 'Position wählen' }
    : undefined;
  const formatValueText = useCustomLabels ? (v: number, d: number) => `${Math.round(v)} von ${Math.round(d)} s` : undefined;

  return (
    <div className="content" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24, padding: 16, background: bg }}>
      <div style={{ width: boxWidth, maxWidth: '100%' }}>
        <PlayerCard
          data-testid="player"
          aria-label="Primary player"
          title="Midnight Signal"
          subtitle="Ada · Night Lines"
          cover={<img src={coverUrl} alt="" />}
          playing={playing}
          onPlayingChange={(next) => { setPlaying(next); add(next ? 'play' : 'pause'); }}
          position={position}
          duration={100}
          onSeek={(s) => { setPosition(s); add('seek'); }}
          peaks={peaks}
          onPrevious={() => add('prev')}
          onNext={() => add('next')}
          labels={labels}
          formatValueText={formatValueText}
          mode={mode}
          tone={tone}
        />
      </div>
      <div style={{ width: 560, maxWidth: '100%', boxSizing: 'border-box', padding: 12, background: '#0C0B0E' }}>
        <PlayerCard
          data-testid="player-second"
          aria-label="Secondary player"
          title="Harbor Echo"
          subtitle="Kai · Still Water"
          cover={<img src={coverUrl} alt="" />}
          playing={true}
          onPlayingChange={() => {}}
          position={60}
          duration={100}
          onSeek={() => {}}
          peaks={peaks}
          mode="dark"
          tone="jade"
        />
      </div>
      <output data-testid="log" style={{ color: fg }}>{log.join('|')}</output>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
