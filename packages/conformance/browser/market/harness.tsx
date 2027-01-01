import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/design-nocturne/index.css';
import '@monok-ui/design-sculpted-solid/core.css';
import '@monok-ui/design-liquid-glass/core.css';
import { GlowTile, PlayerCard, TrackList, Waveform } from '@monok-ui/react';

const params = new URLSearchParams(location.search);

const cover = (
  <img
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%23c60'/%3E%3C/svg%3E"
    alt=""
  />
);
const tracks = [
  { id: 'one', title: 'First Song', artist: 'Some Band', duration: 100, cover },
  { id: 'two', title: 'Second Song', artist: 'Other Band', duration: 222, cover },
];
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));

function App() {
  const [position, setPosition] = React.useState(20);
  const [playing, setPlaying] = React.useState(false);
  const [current, setCurrent] = React.useState('one');
  const [on, setOn] = React.useState(false);
  const [blocked, setBlocked] = React.useState(false);
  const [log, setLog] = React.useState<string[]>([]);
  const add = (entry: string) => setLog((entries) => [...entries, entry]);
  const track = tracks.find(({ id }) => id === current)!;
  /** With `?stop` in the address, the app handles what is pressed on the bar itself. */
  const stop = (event: React.SyntheticEvent) => {
    if (!params.has('stop')) return;
    add(event.type);
    event.preventDefault();
  };

  const design = params.get('design') ?? 'nocturne';
  const mode = params.get('mode') ?? 'dark';
  const preset = params.get('preset') ?? undefined;
  const bgVar =
    design === 'solid'
      ? 'var(--mk-solid-canvas)'
      : design === 'glass'
        ? 'var(--mk-glass-canvas)'
        : 'var(--mk-nocturne-canvas)';
  const fgVar =
    design === 'solid'
      ? 'var(--mk-solid-fg-primary)'
      : design === 'glass'
        ? 'var(--mk-glass-fg-primary)'
        : 'var(--mk-nocturne-fg-primary)';

  return (
    <div
      className="content"
      data-mk-design={design}
      data-mk-preset={preset}
      data-mk-mode={mode}
      style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24, padding: 16, background: bgVar }}
    >
      <Waveform
        data-testid="wave"
        aria-label="Position"
        title="Drag to seek"
        peaks={peaks}
        value={position}
        duration={100}
        disabled={blocked}
        onSeek={(seconds) => {
          setPosition(seconds);
          add('seek');
        }}
        onClick={() => add('click')}
        onPointerDown={stop}
        onKeyDown={stop}
      />
      <PlayerCard
        data-testid="player"
        title={track.title}
        subtitle={track.artist}
        cover={cover}
        playing={playing}
        onPlayingChange={setPlaying}
        position={position}
        duration={100}
        onSeek={setPosition}
        peaks={peaks}
        onNext={() => add('next')}
        labels={{ seek: 'Suchen' }}
        formatValueText={(value, duration) => `${Math.round(value)} von ${duration}`}
      />
      <TrackList
        aria-label="Queue"
        tracks={tracks}
        currentId={current}
        playing={playing}
        onTrackPress={(id) => {
          setPlaying(id === current ? !playing : true);
          setCurrent(id);
        }}
      />
      <div>
        <GlowTile label="Record" aria-pressed={on} onClick={() => setOn(!on)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="7" />
          </svg>
        </GlowTile>
      </div>
      <div style={{ width: 'max-content' }}>
        <PlayerCard
          data-testid="shrink"
          aria-label="In a narrow parent"
          title="Title"
          cover={cover}
          playing={false}
          onPlayingChange={setPlaying}
          position={0}
          duration={100}
          onSeek={setPosition}
          peaks={peaks}
        />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', width: 200 }}>
        <PlayerCard
          data-testid="column"
          aria-label="In a narrow column"
          title="Title"
          cover={cover}
          playing={false}
          onPlayingChange={setPlaying}
          position={0}
          duration={100}
          onSeek={setPosition}
          peaks={peaks}
        />
      </div>
      <input type="checkbox" aria-label="Block" checked={blocked} onChange={(event) => setBlocked(event.target.checked)} />
      <output data-testid="log" style={{ color: fgVar }}>
        {log.join('|')}
      </output>
      <div style={{ height: 1200 }} />
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
