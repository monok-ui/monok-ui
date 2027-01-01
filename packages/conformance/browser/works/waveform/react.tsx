import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/waveform/styles.css';
import { Waveform } from '@monok-ui/waveform/react';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';
const fg = mode === 'light' ? '#17171B' : '#FAFAFC';
const peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));

function App() {
  const [position, setPosition] = React.useState(20);
  const [blocked, setBlocked] = React.useState(false);
  const [log, setLog] = React.useState<string[]>([]);
  const add = (entry: string) => setLog((entries) => [...entries, entry]);
  const stop = (event: React.SyntheticEvent) => {
    if (!params.has('stop')) return;
    add(event.type);
    event.preventDefault();
  };
  return (
    <div className="content" style={{ display: 'grid', gap: 24, padding: 16, background: bg }}>
      <Waveform
        data-testid="wave"
        aria-label="Position"
        title="Drag to seek"
        peaks={peaks}
        value={position}
        duration={100}
        disabled={blocked}
        mode={mode}
        tone={tone}
        onSeek={(seconds) => { setPosition(seconds); add('seek'); }}
        onClick={() => add('click')}
        onPointerDown={stop}
        onKeyDown={stop}
      />
      <div style={{ padding: 12, background: '#0C0B0E' }}>
        <Waveform data-testid="wave-second" aria-label="Second position" peaks={peaks} value={60} duration={100} mode="dark" tone="jade" />
      </div>
      <input type="checkbox" aria-label="Block" checked={blocked} onChange={(e) => setBlocked(e.target.checked)} />
      <output data-testid="log" style={{ color: fg }}>{log.join('|')}</output>
      <div style={{ height: 1200 }} />
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
