import '@angular/compiler';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, provideExperimentalZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/waveform/styles.css';
import { Waveform } from '@monok-ui/waveform/angular';

const params = new URLSearchParams(location.search);
if (params.has('host')) import('./host.css');

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Waveform],
  template: `
    <div class="content" [style.display]="'grid'" [style.gap]="'24px'" [style.padding]="'16px'" [style.background]="bg">
      <mk-waveform #waveEl data-testid="wave" aria-label="Position" title="Drag to seek" [peaks]="peaks" [value]="position()" [duration]="100" [disabled]="blocked()" [mode]="mode" [tone]="tone" (seek)="onSeek($event)" (click)="add('click')" />
      <div style="padding: 12px; background: #0C0B0E">
        <mk-waveform data-testid="wave-second" aria-label="Second position" [peaks]="peaks" [value]="60" [duration]="100" mode="dark" tone="jade" />
      </div>
      <input type="checkbox" aria-label="Block" [checked]="blocked()" (change)="blocked.set($any($event.target).checked)" />
      <output data-testid="log" [style.color]="fg">{{ log().join('|') }}</output>
      <div style="height: 1200px"></div>
    </div>
  `,
})
class App implements AfterViewInit, OnDestroy {
  @ViewChild('waveEl', { read: ElementRef }) private waveEl?: ElementRef<HTMLElement>;
  private readonly captureStop = (event: Event) => {
    if (!params.has('stop')) return;
    this.add(event.type);
    event.preventDefault();
  };
  ngAfterViewInit(): void {
    const el = this.waveEl?.nativeElement;
    if (!el || !params.has('stop')) return;
    el.addEventListener('pointerdown', this.captureStop, { capture: true });
    el.addEventListener('keydown', this.captureStop, { capture: true });
  }
  ngOnDestroy(): void {
    const el = this.waveEl?.nativeElement;
    if (!el) return;
    el.removeEventListener('pointerdown', this.captureStop, { capture: true });
    el.removeEventListener('keydown', this.captureStop, { capture: true });
  }
  readonly peaks = Array.from({ length: 48 }, (_, index) => 0.2 + 0.8 * Math.abs(Math.sin(index * 0.4)));
  readonly position = signal(20);
  readonly blocked = signal(false);
  readonly log = signal<string[]>([]);
  readonly mode = (params.get('mode') as 'light' | 'dark' | null) ?? undefined;
  readonly tone = (params.get('tone') as 'azure' | 'amber' | 'jade' | null) ?? 'azure';
  readonly bg = this.mode === 'light' ? '#F3F3F6' : '#0C0B0E';
  readonly fg = this.mode === 'light' ? '#17171B' : '#FAFAFC';
  add(entry: string): void { this.log.update((entries) => [...entries, entry]); }
  onSeek(seconds: number): void { this.position.set(seconds); this.add('seek'); }
}

bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] });
