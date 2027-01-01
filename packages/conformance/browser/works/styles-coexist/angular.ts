import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/liquid-glass/styles.css';
import '@monok-ui/sculpted-solid/styles.css';
import {
  Theme as GlassTheme,
  Button as GlassButton,
  Dialog as GlassDialog,
  Select as GlassSelect,
  Tabs as GlassTabs,
} from '@monok-ui/liquid-glass/angular';
import {
  Theme as SolidTheme,
  Button as SolidButton,
  Dialog as SolidDialog,
  Select as SolidSelect,
  Tabs as SolidTabs,
} from '@monok-ui/sculpted-solid/angular';

const params = new URLSearchParams(location.search);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    GlassTheme, GlassButton, GlassDialog, GlassSelect, GlassTabs,
    SolidTheme, SolidButton, SolidDialog, SolidSelect, SolidTabs,
  ],
  template: `
    <div style="display:flex;gap:24px;flex-wrap:wrap">
      @if (only !== 'solid') {
        <section id="glass-section">
          <mk-glass-theme [mode]="mode">
            <div style="display:flex;flex-direction:column;gap:12px">
              <mk-glass-button data-testid="glass-button" variant="primary" (press)="glassOpen.set(true)">Open Glass</mk-glass-button>
              <mk-glass-tabs defaultValue="one" [items]="tabItems"></mk-glass-tabs>
              <mk-glass-select label="Glass choice" [items]="items" defaultValue="a"></mk-glass-select>
              <mk-glass-dialog
                [open]="glassOpen()"
                (openChange)="glassOpen.set($event)"
                title="Glass Dialog"
                description="Liquid Glass modal"
                data-testid="glass-dialog"
              >
                <p>Inside Liquid Glass</p>
                <mk-glass-button variant="surface" (press)="solidOpen.set(true)">Open Solid on top</mk-glass-button>
              </mk-glass-dialog>
            </div>
          </mk-glass-theme>
        </section>
      }
      @if (only !== 'glass') {
        <section id="solid-section">
          <mk-solid-theme [mode]="mode">
            <div style="display:flex;flex-direction:column;gap:12px">
              <mk-solid-button data-testid="solid-button" variant="primary" (press)="solidOpen.set(true)">Open Solid</mk-solid-button>
              <mk-solid-tabs defaultValue="one" [items]="tabItems"></mk-solid-tabs>
              <mk-solid-select label="Solid choice" [items]="items" defaultValue="a"></mk-solid-select>
              <mk-solid-dialog
                [open]="solidOpen()"
                (openChange)="solidOpen.set($event)"
                title="Solid Dialog"
                description="Sculpted Solid modal"
                data-testid="solid-dialog"
              >
                <p>Inside Sculpted Solid</p>
              </mk-solid-dialog>
            </div>
          </mk-solid-theme>
        </section>
      }
    </div>
  `,
})
class App {
  readonly only = params.get('only');
  readonly mode: 'light' | 'dark' = params.get('mode') === 'dark' ? 'dark' : 'light';
  readonly glassOpen = signal(false);
  readonly solidOpen = signal(false);
  readonly items = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ];
  readonly tabItems = [
    { value: 'one', label: 'One', content: 'First tab' },
    { value: 'two', label: 'Two', content: 'Second tab' },
  ];
}

bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] });
