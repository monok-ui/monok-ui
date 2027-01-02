import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/liquid-glass/styles.css';
import '@monok-ui/cozy-island/styles.css';
import {
  Button as GlassButton,
  Dialog as GlassDialog,
  Select as GlassSelect,
  SegmentedControl as GlassSegmentedControl,
} from '@monok-ui/liquid-glass/react';
import {
  Button as IslandButton,
  Modal as IslandModal,
  Select as IslandSelect,
  Tabs as IslandTabs,
} from '@monok-ui/cozy-island/react';

const params = new URLSearchParams(location.search);
const only = params.get('only'); // 'glass' | 'island' | null
const mode = (params.get('mode') === 'dark' ? 'dark' : 'light') as 'light' | 'dark';
const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];
const islandItems = items.map((item) => ({ key: item.value, label: item.label }));
const tabItems = [
  { key: 'one', label: 'One', children: 'First tab' },
  { key: 'two', label: 'Two', children: 'Second tab' },
];

function App() {
  const [glassOpen, setGlassOpen] = React.useState(false);
  const [islandOpen, setIslandOpen] = React.useState(false);
  return (
    <div data-theme={mode} style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      {only !== 'island' ? (
        <section id="glass-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <GlassButton data-testid="glass-button" variant="filled" onClick={() => setGlassOpen(true)}>
              Open Glass
            </GlassButton>
            <GlassSegmentedControl
              aria-label="Glass tabs"
              defaultValue="one"
              items={[
                { value: 'one', label: 'One' },
                { value: 'two', label: 'Two' },
              ]}
            />
            <GlassSelect aria-label="Glass choice" items={items} defaultValue="a" />
            <GlassDialog
              open={glassOpen}
              onOpenChange={setGlassOpen}
              title="Glass Dialog"
              description="Liquid Glass modal"
              data-testid="glass-dialog"
            >
              <p>Inside Liquid Glass</p>
              <GlassButton onClick={() => setIslandOpen(true)}>Open Island on top</GlassButton>
            </GlassDialog>
          </div>
        </section>
      ) : null}
      {only !== 'glass' ? (
        <section id="island-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <IslandButton data-testid="island-button" type="primary" onClick={() => setIslandOpen(true)}>
              Open Island
            </IslandButton>
            <IslandTabs items={tabItems} />
            <IslandSelect aria-label="Island choice" options={islandItems} defaultValue="a" />
            <IslandModal
              open={islandOpen}
              onClose={() => setIslandOpen(false)}
              title="Island Dialog"
              footer={null}
            >
              <p>Inside Cozy Island</p>
            </IslandModal>
          </div>
        </section>
      ) : null}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
