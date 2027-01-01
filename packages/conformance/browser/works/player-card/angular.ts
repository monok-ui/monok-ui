import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/player-card/styles.css';
import { PlayerCard } from '@monok-ui/player-card/angular';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const coverUrl =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#1e293b"/><circle cx="60" cy="60" r="36" fill="#38bdf8"/></svg>'
  );

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PlayerCard],
  template: `
    <div class="content" [style.display]="'grid'" [style.grid-template-columns]="'minmax(0, 1fr)'" [style.gap]="'24px'" [style.padding]="'16px'" [style.background]="bg">
      <div [style.width.px]="boxWidth" style="max-width: 100%">
        <mk-player-card
          data-testid="player"
          aria-label="Primary player"
          title="Midnight Signal"
          subtitle="Ada · Night Lines"
          [cover]="coverUrl"
          [playing]="playing()"
          [position]="position()"
          [duration]="100"
          [peaks]="peaks"
          showPrevious
          showNext
          [labels]="labels"
          [formatValueText]="formatValueText"
          [mode]="mode"
          [tone]="tone"
          (playingChange)="onPlaying($event)"
          (seek)="onSeek($event)"
          (previous)="add('prev')"
          (next)="add('next')"
        />
      </div>
      <div style="width: 560px; max-width: 100%; box-sizing: border-box; padding: 12px; background: #0C0B0E">
        <mk-player-card
          data-testid="player-second"
          aria-label="Secondary player"
          title="Harbor Echo"
          subtitle="Kai · Still Water"
          [cover]="coverUrl"
          [playing]="true"
          [position]="60"
          [duration]="100"
          [peaks]="peaks"
          mode="dark"
          tone="jade"
        />
      </div>
      <output data-testid="log" [style.color]="fg">{{ log().join('|') }}</output>
    </div>
  `,
})
class App {
  readonly coverUrl = coverUrl;
  readonly peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));
  readonly playing = signal(false);
  readonly position = signal(20);
  readonly log = signal<string[]>([]);
  readonly mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
  readonly tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
  readonly boxWidth = params.get('width') ? Number(params.get('width')) : 560;
  readonly labels = params.has('labels')
    ? { nowPlaying: 'Wiedergabe', play: 'Abspielen', pause: 'Pause', previous: 'Zurück', next: 'Weiter', seek: 'Position wählen' }
    : undefined;
  readonly formatValueText = params.has('labels')
    ? (v: number, d: number) => `${Math.round(v)} von ${Math.round(d)} s`
    : (v: number, d: number) => {
        const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
        return `${fmt(v)} of ${fmt(d)}`;
      };
  readonly bg = this.mode === 'light' ? '#F3F3F6' : '#0C0B0E';
  readonly fg = this.mode === 'light' ? '#17171B' : '#FAFAFC';
  add(entry: string): void { this.log.update((entries) => [...entries, entry]); }
  onPlaying(next: boolean): void { this.playing.set(next); this.add(next ? 'play' : 'pause'); }
  onSeek(seconds: number): void { this.position.set(seconds); this.add('seek'); }
}

bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] });
