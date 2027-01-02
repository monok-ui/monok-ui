import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@monok-ui/liquid-glass/styles.css';
import '@monok-ui/sculpted-solid/styles.css';
import {
  Button as GlassButton,
  Dialog as GlassDialog,
  Select as GlassSelect,
  SegmentedControl as GlassSegmentedControl,
} from '@monok-ui/liquid-glass/react';
import {
  Theme as SolidTheme,
  Button as SolidButton,
  Dialog as SolidDialog,
  Select as SolidSelect,
  Tabs as SolidTabs,
} from '@monok-ui/sculpted-solid/react';

const params = new URLSearchParams(location.search);
const only = params.get('only'); // 'glass' | 'solid' | null
const mode = (params.get('mode') === 'dark' ? 'dark' : 'light') as 'light' | 'dark';
const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];
const tabItems = [
  { value: 'one', label: 'One', content: 'First tab' },
  { value: 'two', label: 'Two', content: 'Second tab' },
];

function App() {
  const [glassOpen, setGlassOpen] = React.useState(false);
  const [solidOpen, setSolidOpen] = React.useState(false);
  return (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      {only !== 'solid' ? (
        <section id="glass-section">
          <div data-theme={mode}>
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
                <GlassButton onClick={() => setSolidOpen(true)}>
                  Open Solid on top
                </GlassButton>
              </GlassDialog>
            </div>
          </div>
        </section>
      ) : null}
      {only !== 'glass' ? (
        <section id="solid-section">
          <SolidTheme mode={mode}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <SolidButton data-testid="solid-button" variant="primary" onClick={() => setSolidOpen(true)}>
                Open Solid
              </SolidButton>
              <SolidTabs defaultValue="one" items={tabItems} />
              <SolidSelect label="Solid choice" items={items} defaultValue="a" />
              <SolidDialog
                open={solidOpen}
                onOpenChange={setSolidOpen}
                title="Solid Dialog"
                description="Sculpted Solid modal"
                data-testid="solid-dialog"
              >
                <p>Inside Sculpted Solid</p>
              </SolidDialog>
            </div>
          </SolidTheme>
        </section>
      ) : null}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
