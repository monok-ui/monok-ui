import { Component, provideExperimentalZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  MonokProviderDirective,
  MkButtonComponent as OldButton,
  MkDialogComponent as OldDialog,
  MkSelectComponent as OldSelect,
  MkTabsComponent as OldTabs,
  MkSlotDirective as OldSlot,
  MkTriggerDirective as OldTrigger,
} from '@monok-ui/angular';
import {
  Theme,
  Button as NewButton,
  Dialog as NewDialog,
  Select as NewSelect,
  Tabs as NewTabs,
  SlotDirective as NewSlot,
  TriggerDirective as NewTrigger,
} from '../../../styles/liquid-glass/src/angular/index.js';

@Component({
  selector: 'cmp-root',
  standalone: true,
  imports: [
    MonokProviderDirective, OldButton, OldDialog, OldSelect, OldTabs, OldSlot, OldTrigger,
    Theme, NewButton, NewDialog, NewSelect, NewTabs, NewSlot, NewTrigger,
  ],
  template: `
    <div class="grid">
      <div class="col" id="old">
        <h2>OLD (&#64;monok-ui/angular + design-liquid-glass)</h2>
        <div monokProvider design="glass" preset="frost" [mode]="mode">
          <div class="row">
            <mk-button variant="primary">Primary</mk-button>
            <mk-button variant="surface">Surface</mk-button>
            <mk-button variant="ink">Ink</mk-button>
            <mk-button variant="danger">Danger</mk-button>
            <mk-button variant="ghost">Ghost</mk-button>
            <mk-button size="sm">Sm</mk-button>
            <mk-button size="lg">Lg</mk-button>
            <mk-button [disabled]="true">Disabled</mk-button>
          </div>
          <div class="row">
            <mk-tabs defaultValue="overview" [items]="tabs"></mk-tabs>
          </div>
          <div class="row">
            <mk-select label="Fruit" [items]="items" defaultValue="apple"></mk-select>
          </div>
          <div class="row">
            <mk-dialog title="Old Dialog" description="Comparing styles side by side.">
              <mk-button mkTrigger variant="surface">Open Dialog</mk-button>
              Dialog body text.
              <ng-template mkSlot="footer"><mk-button>Confirm</mk-button></ng-template>
            </mk-dialog>
          </div>
        </div>
      </div>
      <div class="col" id="new">
        <h2>NEW (&#64;monok-ui/liquid-glass/angular)</h2>
        <mk-glass-theme preset="frost" [mode]="mode">
          <div class="row">
            <mk-glass-button variant="primary">Primary</mk-glass-button>
            <mk-glass-button variant="surface">Surface</mk-glass-button>
            <mk-glass-button variant="ink">Ink</mk-glass-button>
            <mk-glass-button variant="danger">Danger</mk-glass-button>
            <mk-glass-button variant="ghost">Ghost</mk-glass-button>
            <mk-glass-button size="sm">Sm</mk-glass-button>
            <mk-glass-button size="lg">Lg</mk-glass-button>
            <mk-glass-button [disabled]="true">Disabled</mk-glass-button>
          </div>
          <div class="row">
            <mk-glass-tabs defaultValue="overview" [items]="tabs"></mk-glass-tabs>
          </div>
          <div class="row">
            <mk-glass-select label="Fruit" [items]="items" defaultValue="apple"></mk-glass-select>
          </div>
          <div class="row">
            <mk-glass-dialog title="New Dialog" description="Comparing styles side by side.">
              <mk-glass-button mkGlassTrigger variant="surface">Open Dialog</mk-glass-button>
              Dialog body text.
              <ng-template mkGlassSlot="footer"><mk-glass-button>Confirm</mk-glass-button></ng-template>
            </mk-glass-dialog>
          </div>
        </mk-glass-theme>
      </div>
    </div>
  `,
})
class App {
  mode: 'light' | 'dark' = new URLSearchParams(location.search).get('mode') === 'dark' ? 'dark' : 'light';
  items = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
  ];
  tabs = [
    { value: 'overview', label: 'Overview', content: 'Overview panel content.' },
    { value: 'details', label: 'Details', content: 'Details panel content.' },
    { value: 'history', label: 'History', content: 'History panel content.' },
  ];
}

bootstrapApplication(App, {
  providers: [provideExperimentalZonelessChangeDetection()],
}).catch((err) => console.error(err));
