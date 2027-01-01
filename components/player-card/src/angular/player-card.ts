import { booleanAttribute, Component, EventEmitter, Input, Output } from '@angular/core';
import { LucidePause, LucidePlay, LucideSkipBack, LucideSkipForward } from '@lucide/angular';
import { formatMediaTime } from '../shared/audio.js';
import {
  DEFAULT_PLAYER_CARD_LABELS,
  defaultFormatPlayerCardValueText,
  type PlayerCardLabels,
} from '../shared/labels.js';
import type { PlayerCardMode, PlayerCardTone } from '../shared/theme.js';
import { WaveformPart } from './waveform-part.js';

export type { PlayerCardLabels, PlayerCardMode, PlayerCardTone };

/**
 * @slot mkCover - Custom cover artwork element, in place of the `cover` image URL.
 */
@Component({
  selector: 'mk-player-card',
  standalone: true,
  imports: [WaveformPart, LucidePlay, LucidePause, LucideSkipBack, LucideSkipForward],
  host: { style: 'display: contents', '[attr.aria-label]': 'null' },
  template: `
    <section
      class="mk-player-card"
      [attr.aria-label]="ariaLabel || title"
      [attr.data-mode]="mode || null"
      [attr.data-tone]="tone"
    >
      <div class="mk-player-card-frame">
        <div class="mk-player-card-panel">
          <div class="mk-player-card-cover">
            @if (cover) {
              <img [src]="cover" alt="" />
            } @else {
              <ng-content select="[mkCover]" />
            }
          </div>
          <div class="mk-player-card-body">
            <div class="mk-player-card-text">
              <p class="mk-player-card-eyebrow">{{ text.nowPlaying }}</p>
              <p class="mk-player-card-title">{{ title }}</p>
              @if (subtitle) {
                <p class="mk-player-card-subtitle">{{ subtitle }}</p>
              }
            </div>
            <div class="mk-player-card-seek">
              <mk-player-card-waveform
                [peaks]="peaks"
                [value]="position"
                [duration]="duration"
                [aria-label]="text.seek"
                [formatValueText]="formatValueText"
                (seek)="seek.emit($event)"
              />
              <div class="mk-player-card-times" dir="ltr" aria-hidden="true">
                <span>{{ formatTime(position) }}</span>
                <span>{{ formatTime(duration) }}</span>
              </div>
            </div>
            <div class="mk-player-card-controls" dir="ltr">
              @if (showPrevious) {
                <button
                  type="button"
                  class="mk-player-card-skip"
                  [attr.aria-label]="text.previous"
                  (click)="previous.emit()"
                >
                  <svg lucideSkipBack [size]="20" fill="currentColor" stroke="currentColor" [strokeWidth]="2" aria-hidden="true"></svg>
                </button>
              }
              <button
                type="button"
                class="mk-player-card-play"
                [attr.aria-label]="playing ? text.pause : text.play"
                (click)="playingChange.emit(!playing)"
              >
                @if (playing) {
                  <svg lucidePause [size]="20" fill="currentColor" stroke="none" aria-hidden="true"></svg>
                } @else {
                  <svg lucidePlay [size]="20" fill="currentColor" stroke="none" aria-hidden="true"></svg>
                }
              </button>
              @if (showNext) {
                <button
                  type="button"
                  class="mk-player-card-skip"
                  [attr.aria-label]="text.next"
                  (click)="next.emit()"
                >
                  <svg lucideSkipForward [size]="20" fill="currentColor" stroke="currentColor" [strokeWidth]="2" aria-hidden="true"></svg>
                </button>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class PlayerCard {
  /** Title of the track. */
  @Input({ required: true }) title = '';
  /** Accessible label override for the player landmark. */
  @Input('aria-label') ariaLabel?: string;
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
  /** Bar heights from 0 to 1. */
  @Input({ required: true }) peaks: readonly number[] = [];
  /** Shows the button for the previous track. */
  @Input({ transform: booleanAttribute }) showPrevious = false;
  /** Shows the button for the next track. */
  @Input({ transform: booleanAttribute }) showNext = false;
  /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
  @Input() labels?: Partial<PlayerCardLabels>;
  /** What screen readers say for the position, for other languages. */
  @Input() formatValueText: (value: number, duration: number) => string = defaultFormatPlayerCardValueText;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  @Input() mode?: PlayerCardMode;
  /** Preset color of the accent and hover glow. Defaults to `azure`. */
  @Input() tone: PlayerCardTone = 'azure';

  /** Emitted when play or pause is pressed. */
  @Output() playingChange = new EventEmitter<boolean>();
  /** Emitted with the new position in seconds, also while dragging. */
  @Output() seek = new EventEmitter<number>();
  /** Emitted when the previous track button is pressed. */
  @Output() previous = new EventEmitter<void>();
  /** Emitted when the next track button is pressed. */
  @Output() next = new EventEmitter<void>();

  protected readonly formatTime = formatMediaTime;

  protected get text(): PlayerCardLabels {
    return { ...DEFAULT_PLAYER_CARD_LABELS, ...this.labels };
  }
}
