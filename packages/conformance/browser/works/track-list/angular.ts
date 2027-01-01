import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/track-list/styles.css';
import { TrackList } from '@monok-ui/track-list/angular';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');
const coverUrl =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1e293b"/><circle cx="40" cy="40" r="24" fill="#38bdf8"/></svg>'
  );

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TrackList],
  template: `
    <div class="content" [style.display]="'grid'" [style.gap]="'24px'" [style.padding]="'16px'" [style.background]="bg">
      <mk-track-list
        data-testid="list"
        aria-label="Queue"
        [tracks]="tracks"
        [currentId]="currentId()"
        [playing]="playing()"
        [mode]="mode"
        [tone]="tone"
        (trackPress)="press($event)"
      />
      <div style="padding: 12px; background: #0C0B0E">
        <mk-track-list
          data-testid="list-second"
          aria-label="Second queue"
          [tracks]="tracks"
          currentId="2"
          [playing]="false"
          mode="dark"
          tone="jade"
        />
      </div>
      <output data-testid="log" [style.color]="fg">{{ log().join('|') }}</output>
    </div>
  `,
})
class App {
  readonly tracks = [
    { id: '1', title: 'Midnight', artist: 'Ada', duration: 194, cover: coverUrl },
    { id: '2', title: 'Harbor', artist: 'Kai', duration: 221, cover: coverUrl },
    { id: '3', title: 'Drift', artist: 'Ren', duration: 165, cover: coverUrl },
  ];
  readonly currentId = signal('1');
  readonly playing = signal(true);
  readonly log = signal<string[]>([]);
  readonly mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
  readonly tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
  readonly bg = this.mode === 'light' ? '#F3F3F6' : '#0C0B0E';
  readonly fg = this.mode === 'light' ? '#17171B' : '#FAFAFC';
  press(id: string): void {
    this.log.update((entries) => [...entries, id]);
    if (id === this.currentId()) {
      this.playing.update((p) => !p);
    } else {
      this.currentId.set(id);
      this.playing.set(true);
    }
  }
}

bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] });
