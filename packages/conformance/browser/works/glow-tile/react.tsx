import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/glow-tile/styles.css';
import { GlowTile } from '@monok-ui/glow-tile/react';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
const tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
const bg = mode === 'light' ? '#F3F3F6' : '#0C0B0E';

function App() {
  const [on, setOn] = React.useState(false);
  const [secondOn, setSecondOn] = React.useState(true);
  return (
    <div className="content" style={{ display: 'flex', gap: 16, padding: 16, background: bg }}>
      <GlowTile data-testid="tile" label="Record" aria-pressed={on} mode={mode} tone={tone} onClick={() => setOn(!on)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /></svg>
      </GlowTile>
      <GlowTile
        data-testid="tile-second"
        label="Monitor"
        aria-pressed={secondOn}
        mode={mode === 'light' ? 'dark' : 'light'}
        tone={tone === 'amber' ? 'jade' : 'amber'}
        onClick={() => setSecondOn(!secondOn)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /></svg>
      </GlowTile>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
