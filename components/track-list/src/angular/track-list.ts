import { booleanAttribute, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucidePlay } from '@lucide/angular';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_TRACK_LIST_LABELS, type TrackListLabels } from '../shared/labels.js';
import type { TrackListMode, TrackListTone } from '../shared/theme.js';

export type { TrackListLabels, TrackListMode, TrackListTone };

/** A track item for `mk-track-list`. */
export interface Track {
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
  selector: 'mk-track-list',
  standalone: true,
  imports: [LucidePlay],
  host: { style: 'display: contents', '[attr.aria-label]': 'null' },
  // monok-graphic: moving equalizer bars for the current track
  template: `
    <ul
      role="list"
      class="mk-track-list"
      [attr.aria-label]="ariaLabel"
      [attr.data-mode]="mode || null"
      [attr.data-tone]="tone"
    >
      @for (track of tracks; track track.id) {
        <li class="mk-track-list-item">
          <button
            type="button"
            class="mk-track-list-row"
            [attr.aria-current]="track.id === currentId ? 'true' : null"
            (click)="trackPress.emit(track.id)"
          >
            <span class="mk-track-list-hidden">
              {{ track.id === currentId && playing ? text.pause : text.play }}&nbsp;
            </span>
            @if (track.cover) {
              <span class="mk-track-list-cover">
                <img [src]="track.cover" alt="" />
              </span>
            }
            <span class="mk-track-list-text">
              <span class="mk-track-list-title">{{ track.title }}&nbsp;</span>
              <span class="mk-track-list-artist">{{ track.artist }}&nbsp;</span>
            </span>
            <span class="mk-track-list-time">{{ formatTime(track.duration) }}</span>
            <span
              class="mk-track-list-mark"
              [attr.data-moving]="track.id === currentId && playing ? '' : null"
            >
              @if (track.id === currentId) {
                <svg class="mk-track-list-bars" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  <path d="M2 8v4" />
                  <path d="M6 5v10" />
                  <path d="M10 2v16" />
                  <path d="M14 5v10" />
                  <path d="M18 8v4" />
                </svg>
              } @else {
                <svg lucidePlay [size]="20" fill="currentColor" stroke="none" aria-hidden="true"></svg>
              }
            </span>
          </button>
        </li>
      }
    </ul>
  `,
})
export class TrackList {
  /** Tracks in order. */
  @Input({ required: true }) tracks: readonly Track[] = [];
  /** Id of the current track. */
  @Input() currentId?: string;
  /** Whether the current track is playing. */
  @Input({ transform: booleanAttribute }) playing = false;
  /** Texts for screen readers in other languages: `play` and `pause`. */
  @Input() labels?: Partial<TrackListLabels>;
  /** Accessible name for the list. */
  @Input('aria-label') ariaLabel?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  @Input() mode?: TrackListMode;
  /** Preset color of the glow and current mark. Defaults to `azure`. */
  @Input() tone: TrackListTone = 'azure';

  /** Emitted with the id of the pressed track. For the current one, play or pause it. */
  @Output() trackPress = new EventEmitter<string>();

  protected readonly formatTime = formatMediaTime;

  protected get text(): TrackListLabels {
    return { ...DEFAULT_TRACK_LIST_LABELS, ...this.labels };
  }
}
