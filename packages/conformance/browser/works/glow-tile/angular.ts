import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/glow-tile/styles.css';
import { GlowTile } from '@monok-ui/glow-tile/angular';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GlowTile],
  template: `
    <div class="content" [style.display]="'flex'" [style.gap]="'16px'" [style.padding]="'16px'" [style.background]="bg">
      <mk-glow-tile data-testid="tile" label="Record" [pressed]="on()" [mode]="mode" [tone]="tone" (press)="on.set(!on())">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /></svg>
      </mk-glow-tile>
      <mk-glow-tile data-testid="tile-second" label="Monitor" [pressed]="secondOn()" [mode]="secondMode" [tone]="secondTone" (press)="secondOn.set(!secondOn())">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /></svg>
      </mk-glow-tile>
    </div>
  `,
})
class App {
  readonly on = signal(false);
  readonly secondOn = signal(true);
  readonly mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
  readonly tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
  readonly secondMode: 'light' | 'dark' = this.mode === 'light' ? 'dark' : 'light';
  readonly secondTone: 'azure' | 'amber' | 'jade' = this.tone === 'amber' ? 'jade' : 'amber';
  readonly bg = this.mode === 'light' ? '#F3F3F6' : '#0C0B0E';
}

bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] });
