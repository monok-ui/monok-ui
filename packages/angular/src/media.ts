import {
  booleanAttribute,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import {
  DEFAULT_PLAYER_CARD_LABELS,
  DEFAULT_TRACK_LIST_LABELS,
  MEDIA_ICON_PATHS,
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
  formatMediaTime,
} from '@monok-ui/dom';

/** A track item for `mk-track-list`. */
export interface MkTrack {
  /** Identifies the track. */
  id: string;
  /** Title of the track. */
  title: string;
  /** Second line, such as the artist. */
  artist: string;
  /** Length in seconds. */
  duration: number;
  /** Image URL for the cover artwork. */
  cover?: string;
}

@Component({
  selector: 'mk-waveform',
  standalone: true,
  host: { style: 'display: block; inline-size: 100%', '[attr.aria-label]': 'null' },
  template: `
    <div
      dir="ltr"
      data-scope="waveform"
      data-part="root"
      [attr.data-disabled]="blocked ? '' : null"
      [attr.data-pressed]="pressed ? '' : null"
      [style.--mk-waveform-played]="playedPercent"
      (mousedown)="onMouseDown($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel($event)"
      (blur)="onBlur()"
      (keydown)="onKeyDown($event)"
    >
      <svg
        data-scope="waveform"
        data-part="bars"
        data-kind="rest"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path [attr.d]="barsPath" vector-effect="non-scaling-stroke" />
      </svg>
      <svg
        data-scope="waveform"
        data-part="bars"
        data-kind="played"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path [attr.d]="barsPath" vector-effect="non-scaling-stroke" />
      </svg>
      <input
        #inputEl
        data-scope="waveform"
        data-part="input"
        type="range"
        [min]="0"
        [max]="safeDuration"
        step="any"
        [value]="safePosition"
        [disabled]="blocked"
        [attr.aria-label]="ariaLabel"
        [attr.aria-valuetext]="valueText"
        (input)="onRangeInput($event)"
      />
      <span data-scope="waveform" data-part="ring" aria-hidden="true"></span>
    </div>
  `,
})
export class MkWaveformComponent {
  /** Bar heights from 0 to 1, in order. One bar for every 4 to 5 pixels looks right. */
  @Input({ required: true }) peaks: readonly number[] = [];
  /** Position in seconds. */
  @Input({ required: true }) value = 0;
  /** Length in seconds. While it is unknown the bar cannot be moved. */
  @Input({ required: true }) duration = 0;
  /** Seconds per arrow key. Page Up and Page Down move six times as far. */
  @Input() step = 5;
  /** What screen readers say for the position. */
  @Input() formatValueText: (value: number, duration: number) => string = (pos, len) =>
    `${formatMediaTime(pos)} of ${formatMediaTime(len)}`;
  /** Blocks seeking. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Accessible name for the seek bar. */
  @Input('aria-label') ariaLabel = 'Seek';

  /** Emitted with the new position in seconds, also while dragging. */
  @Output() seek = new EventEmitter<number>();

  @ViewChild('inputEl') private inputRef?: ElementRef<HTMLInputElement>;

  protected pressed = false;
  private drag: { pointerId: number; x: number; y: number; from: number; seeking: boolean } | null = null;

  protected get safeDuration(): number {
    return Number.isFinite(this.duration) && this.duration > 0 ? this.duration : 0;
  }

  protected get safePosition(): number {
    return clampMediaValue(this.value, this.safeDuration);
  }

  protected get blocked(): boolean {
    return this.disabled || this.safeDuration === 0;
  }

  protected get playedPercent(): string {
    return `${this.safeDuration ? (this.safePosition / this.safeDuration) * 100 : 0}%`;
  }

  protected get viewBox(): string {
    return `0 0 ${Math.max(this.peaks.length, 1)} 100`;
  }

  protected get barsPath(): string {
    return buildWaveformPath(this.peaks);
  }

  protected get valueText(): string {
    return this.formatValueText(this.safePosition, this.safeDuration);
  }

  private seekFromEvent(event: PointerEvent): void {
    if (this.drag && !this.drag.seeking) {
      this.drag.seeking = true;
      this.pressed = true;
      this.inputRef?.nativeElement.focus({ preventScroll: true });
    }
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.width > 0) {
      this.seek.emit(clampMediaValue((event.clientX - box.left) / box.width, 1) * this.safeDuration);
    }
  }

  protected onMouseDown(event: MouseEvent): void {
    event.preventDefault();
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.blocked || event.button !== 0 || !event.isPrimary) return;
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: this.safePosition,
      seeking: false,
    };
    if (event.pointerType === 'touch') return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.seekFromEvent(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;
    if (this.blocked || event.buttons === 0) {
      this.drag = null;
      return;
    }
    if (!this.drag.seeking) {
      const sideways = Math.abs(event.clientX - this.drag.x);
      const upOrDown = Math.abs(event.clientY - this.drag.y);
      if (Math.max(sideways, upOrDown) < WAVEFORM_TOUCH_SLOP) return;
      if (upOrDown >= sideways) {
        this.drag = null;
        return;
      }
    }
    this.seekFromEvent(event);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;
    if (!this.blocked && !this.drag.seeking) this.seekFromEvent(event);
    this.drag = null;
  }

  protected onPointerCancel(event: PointerEvent): void {
    const start = this.drag;
    if (start?.pointerId !== event.pointerId) return;
    this.drag = null;
    if (start.seeking && !this.blocked) {
      this.seek.emit(clampMediaValue(start.from, this.safeDuration));
    }
  }

  protected onBlur(): void {
    this.pressed = false;
  }

  protected onKeyDown(event: KeyboardEvent): void {
    this.pressed = false;
    const steps = WAVEFORM_KEY_STEPS[event.key];
    if (steps === undefined || this.blocked) return;
    event.preventDefault();
    this.seek.emit(clampMediaValue(this.safePosition + steps * this.step, this.safeDuration));
  }

  protected onRangeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.seek.emit(clampMediaValue(Number(input.value), this.safeDuration));
  }
}

/**
 * @slot mkCover - Custom cover artwork element, in place of the `cover` image URL.
 */
@Component({
  selector: 'mk-player-card',
  standalone: true,
  imports: [MkWaveformComponent],
  host: { style: 'display: contents' },
  template: `
    <section [attr.aria-label]="title" data-scope="player-card" data-part="root">
      <div data-scope="player-card" data-part="frame">
        <div data-scope="player-card" data-part="panel">
          <div data-scope="player-card" data-part="cover">
            @if (cover) {
              <img [src]="cover" alt="" />
            } @else {
              <ng-content select="[mkCover]" />
            }
          </div>
          <div data-scope="player-card" data-part="body">
            <div data-scope="player-card" data-part="text">
              <p data-scope="player-card" data-part="eyebrow">{{ text.nowPlaying }}</p>
              <p data-scope="player-card" data-part="title">{{ title }}</p>
              @if (subtitle) {
                <p data-scope="player-card" data-part="subtitle">{{ subtitle }}</p>
              }
            </div>
            <div data-scope="player-card" data-part="seek">
              <mk-waveform
                [peaks]="peaks"
                [value]="position"
                [duration]="duration"
                [aria-label]="text.seek"
                [formatValueText]="formatValueText"
                (seek)="seek.emit($event)"
              />
              <div data-scope="player-card" data-part="times" dir="ltr" aria-hidden="true">
                <span>{{ formatTime(position) }}</span>
                <span>{{ formatTime(duration) }}</span>
              </div>
            </div>
            <div data-scope="player-card" data-part="controls" dir="ltr">
              @if (showPrevious) {
                <button
                  type="button"
                  data-scope="player-card"
                  data-part="skip"
                  [attr.aria-label]="text.previous"
                  (click)="previous.emit()"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path [attr.d]="icons.previous" />
                  </svg>
                </button>
              }
              <button
                type="button"
                data-scope="player-card"
                data-part="play"
                [attr.aria-label]="playing ? text.pause : text.play"
                (click)="playingChange.emit(!playing)"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                  <path [attr.d]="playing ? icons.pause : icons.play" />
                </svg>
              </button>
              @if (showNext) {
                <button
                  type="button"
                  data-scope="player-card"
                  data-part="skip"
                  [attr.aria-label]="text.next"
                  (click)="next.emit()"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path [attr.d]="icons.next" />
                  </svg>
                </button>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class MkPlayerCardComponent {
  /** Title of the track. */
  @Input({ required: true }) title = '';
  /** Second line, such as artist and album. */
  @Input() subtitle?: string;
  /** Image URL for the cover artwork, or project content with `mkCover`. */
  @Input() cover?: string;
  /** Whether the track plays now. */
  @Input({ transform: booleanAttribute }) playing = false;
  /** Position in seconds. */
  @Input({ required: true }) position = 0;
  /** Length in seconds. */
  @Input({ required: true }) duration = 0;
  /** Bar heights from 0 to 1. See `mk-waveform`. */
  @Input({ required: true }) peaks: readonly number[] = [];
  /** Shows the button for the previous track. */
  @Input({ transform: booleanAttribute }) showPrevious = false;
  /** Shows the button for the next track. */
  @Input({ transform: booleanAttribute }) showNext = false;
  /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
  @Input() labels?: Partial<typeof DEFAULT_PLAYER_CARD_LABELS>;
  /** What screen readers say for the position, for other languages. */
  @Input() formatValueText: (value: number, duration: number) => string = (pos, len) =>
    `${formatMediaTime(pos)} of ${formatMediaTime(len)}`;

  /** Emitted when play or pause is pressed. */
  @Output() playingChange = new EventEmitter<boolean>();
  /** Emitted with the new position in seconds, also while dragging. */
  @Output() seek = new EventEmitter<number>();
  /** Emitted when the previous track button is pressed. */
  @Output() previous = new EventEmitter<void>();
  /** Emitted when the next track button is pressed. */
  @Output() next = new EventEmitter<void>();

  protected readonly icons = MEDIA_ICON_PATHS;
  protected readonly formatTime = formatMediaTime;

  protected get text() {
    return { ...DEFAULT_PLAYER_CARD_LABELS, ...this.labels };
  }
}

@Component({
  selector: 'mk-track-list',
  standalone: true,
  host: { style: 'display: contents', '[attr.aria-label]': 'null' },
  template: `
    <ul role="list" data-scope="track-list" data-part="root" [attr.aria-label]="ariaLabel">
      @for (track of tracks; track track.id) {
        <li data-scope="track-list" data-part="item">
          <button
            type="button"
            data-scope="track-list"
            data-part="row"
            [attr.aria-current]="track.id === currentId ? 'true' : null"
            (click)="trackPress.emit(track.id)"
          >
            <span data-scope="track-list" data-part="hidden">
              {{ track.id === currentId && playing ? text.pause : text.play }}&nbsp;
            </span>
            @if (track.cover) {
              <span data-scope="track-list" data-part="cover">
                <img [src]="track.cover" alt="" />
              </span>
            }
            <span data-scope="track-list" data-part="text">
              <span data-scope="track-list" data-part="title">{{ track.title }}&nbsp;</span>
              <span data-scope="track-list" data-part="artist">{{ track.artist }}&nbsp;</span>
            </span>
            <span data-scope="track-list" data-part="time">{{ formatTime(track.duration) }}</span>
            <span
              data-scope="track-list"
              data-part="mark"
              [attr.data-moving]="track.id === currentId && playing ? '' : null"
            >
              @if (track.id === currentId) {
                <svg data-scope="track-list" data-part="bars" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <path d="M2 8v4" />
                  <path d="M6 5v10" />
                  <path d="M10 2v16" />
                  <path d="M14 5v10" />
                  <path d="M18 8v4" />
                </svg>
              } @else {
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                  <path [attr.d]="playPath" />
                </svg>
              }
            </span>
          </button>
        </li>
      }
    </ul>
  `,
})
export class MkTrackListComponent {
  /** Tracks in order. */
  @Input({ required: true }) tracks: readonly MkTrack[] = [];
  /** Id of the current track. */
  @Input() currentId?: string;
  /** Whether the current track is playing. */
  @Input({ transform: booleanAttribute }) playing = false;
  /** Texts for screen readers in other languages: `play` and `pause`. */
  @Input() labels?: Partial<typeof DEFAULT_TRACK_LIST_LABELS>;
  /** Accessible name for the list. */
  @Input('aria-label') ariaLabel?: string;

  /** Emitted with the id of the pressed track. For the current one, play or pause it. */
  @Output() trackPress = new EventEmitter<string>();

  protected readonly playPath = MEDIA_ICON_PATHS.play;
  protected readonly formatTime = formatMediaTime;

  protected get text() {
    return { ...DEFAULT_TRACK_LIST_LABELS, ...this.labels };
  }
}

@Component({
  selector: 'mk-glow-tile',
  standalone: true,
  host: { style: 'display: contents' },
  template: `
    <button
      [type]="type"
      [attr.aria-label]="label"
      [attr.aria-pressed]="pressed === undefined ? null : String(pressed)"
      [disabled]="disabled"
      data-scope="glow-tile"
      data-part="root"
      [style.--mk-glow-tile-light]="glow || null"
      (click)="press.emit()"
    >
      <ng-content />
    </button>
  `,
})
export class MkGlowTileComponent {
  /** Name of the action, for screen readers. */
  @Input({ required: true }) label = '';
  /** Color of the light: any CSS color. Follows the preset when left out. */
  @Input() glow?: string;
  /** Pressed state when used as a toggle button. */
  @Input() pressed?: boolean;
  /** Disables the tile. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Button type attribute. */
  @Input() type: 'button' | 'submit' | 'reset' = 'button';

  /** Emitted when the tile is clicked. */
  @Output() press = new EventEmitter<void>();

  protected readonly String = String;
}
