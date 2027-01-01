import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { MonokProvider, Button as OldButton, Dialog as OldDialog, Select as OldSelect, Tabs as OldTabs } from '@monok-ui/react';
import { Theme, Button as NewButton, Dialog as NewDialog, Select as NewSelect, Tabs as NewTabs } from '../../../styles/liquid-glass/src/react/index.js';
import '@monok-ui/design-liquid-glass/tokens.css';
import '@monok-ui/design-liquid-glass/material.css';
import '@monok-ui/design-liquid-glass/field.css';
import '@monok-ui/design-liquid-glass/button.css';
import '@monok-ui/design-liquid-glass/dialog.css';
import '@monok-ui/design-liquid-glass/select.css';
import '@monok-ui/design-liquid-glass/tabs.css';
import '../../../styles/liquid-glass/src/shared/tokens.css';
import '../../../styles/liquid-glass/src/shared/material.css';
import '../../../styles/liquid-glass/src/shared/field.css';
import '../../../styles/liquid-glass/src/shared/button.css';
import '../../../styles/liquid-glass/src/shared/dialog.css';
import '../../../styles/liquid-glass/src/shared/select.css';
import '../../../styles/liquid-glass/src/shared/tabs.css';

const items = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

const tabs = [
  { value: 'overview', label: 'Overview', content: 'Overview panel content.' },
  { value: 'details', label: 'Details', content: 'Details panel content.' },
  { value: 'history', label: 'History', content: 'History panel content.' },
];

function App() {
  const mode = new URLSearchParams(location.search).get('mode') === 'dark' ? 'dark' : 'light';
  const openKind = new URLSearchParams(location.search).get('open');
  return (
    <div className="grid" data-mode-test={mode}>
      <div className="col" id="old">
        <h2>OLD (@monok-ui/react + design-liquid-glass)</h2>
        <MonokProvider design="glass" preset="frost" mode={mode}>
          <div className="row">
            <OldButton variant="primary">Primary</OldButton>
            <OldButton variant="surface">Surface</OldButton>
            <OldButton variant="ink">Ink</OldButton>
            <OldButton variant="danger">Danger</OldButton>
            <OldButton variant="ghost">Ghost</OldButton>
            <OldButton size="sm">Sm</OldButton>
            <OldButton size="lg">Lg</OldButton>
            <OldButton disabled>Disabled</OldButton>
          </div>
          <div className="row">
            <OldTabs defaultValue="overview" items={tabs} />
          </div>
          <div className="row">
            <OldSelect label="Fruit" items={items} defaultValue="apple" open={openKind === 'select' ? true : undefined} />
          </div>
          <div className="row">
            <OldDialog
              title="Old Dialog"
              description="Comparing styles side by side."
              trigger={<OldButton variant="surface">Open Dialog</OldButton>}
              open={openKind === 'dialog-old' ? true : undefined}
              footer={<OldButton>Confirm</OldButton>}
            >
              Dialog body text.
            </OldDialog>
          </div>
        </MonokProvider>
      </div>
      <div className="col" id="new">
        <h2>NEW (@monok-ui/liquid-glass/react)</h2>
        <Theme preset="frost" mode={mode}>
          <div className="row">
            <NewButton variant="primary">Primary</NewButton>
            <NewButton variant="surface">Surface</NewButton>
            <NewButton variant="ink">Ink</NewButton>
            <NewButton variant="danger">Danger</NewButton>
            <NewButton variant="ghost">Ghost</NewButton>
            <NewButton size="sm">Sm</NewButton>
            <NewButton size="lg">Lg</NewButton>
            <NewButton disabled>Disabled</NewButton>
          </div>
          <div className="row">
            <NewTabs defaultValue="overview" items={tabs} />
          </div>
          <div className="row">
            <NewSelect label="Fruit" items={items} defaultValue="apple" open={openKind === 'select' ? true : undefined} />
          </div>
          <div className="row">
            <NewDialog
              title="New Dialog"
              description="Comparing styles side by side."
              trigger={<NewButton variant="surface">Open Dialog</NewButton>}
              open={openKind === 'dialog-new' ? true : undefined}
              footer={<NewButton>Confirm</NewButton>}
            >
              Dialog body text.
            </NewDialog>
          </div>
        </Theme>
      </div>
    </div>
  );
}

createRoot(document.getElementById('app')!).render(<App />);
