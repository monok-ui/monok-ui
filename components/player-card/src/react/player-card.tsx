'use client';

import * as React from 'react';
import Pause from 'lucide-react/icons/pause';
import Play from 'lucide-react/icons/play';
import SkipBack from 'lucide-react/icons/skip-back';
import SkipForward from 'lucide-react/icons/skip-forward';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, type PlayerCardLabels } from '../shared/labels.js';
import type { PlayerCardMode, PlayerCardTone } from '../shared/theme.js';
import { WaveformPart } from './waveform-part.js';

export type { PlayerCardLabels, PlayerCardMode, PlayerCardTone };

export interface PlayerCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** Title of the track. */
  title: string;
  /** Second line, such as artist and album. */
  subtitle?: string;
  /** An image, usually with an empty `alt`, because the title is next to it. */
  cover: React.ReactNode;
  /** Whether the track plays now. */
  playing: boolean;
  /** Called when play or pause is pressed. */
  onPlayingChange: (playing: boolean) => void;
  /** Position in seconds. */
  position: number;
  /** Length in seconds. */
  duration: number;
  /** Called with the new position in seconds, also while dragging. */
  onSeek: (seconds: number) => void;
  /** Bar heights from 0 to 1. */
  peaks: readonly number[];
  /** Shows the button for the previous track. */
  onPrevious?: () => void;
  /** Shows the button for the next track. */
  onNext?: () => void;
  /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
  labels?: Partial<PlayerCardLabels>;
  /** What screen readers say for the position, for other languages. */
  formatValueText?: (value: number, duration: number) => string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: PlayerCardMode;
  /** Preset color of the accent and hover glow. Defaults to `azure`. */
  tone?: PlayerCardTone;
}

/**
 * Fits the width it gets: a cover with a play button, a player below its cover, or a player beside it.
 * It plays no sound. Connect it to your audio element.
 */
export const PlayerCard = React.forwardRef<HTMLElement, PlayerCardProps>(function PlayerCard(
  {
    title,
    subtitle,
    cover,
    playing,
    onPlayingChange,
    position,
    duration,
    onSeek,
    peaks,
    onPrevious,
    onNext,
    labels,
    formatValueText,
    mode,
    tone = 'azure',
    className,
    ...rest
  },
  ref
) {
  const text = { ...DEFAULT_PLAYER_CARD_LABELS, ...labels };
  const classes = className ? `mk-player-card ${className}` : 'mk-player-card';
  return (
    <section aria-label={title} {...rest} ref={ref} className={classes} data-mode={mode} data-tone={tone}>
      <div className="mk-player-card-frame">
        <div className="mk-player-card-panel">
          <div className="mk-player-card-cover">{cover}</div>
          <div className="mk-player-card-body">
            <div className="mk-player-card-text">
              <p className="mk-player-card-eyebrow">{text.nowPlaying}</p>
              <p className="mk-player-card-title">{title}</p>
              {subtitle ? <p className="mk-player-card-subtitle">{subtitle}</p> : null}
            </div>
            <div className="mk-player-card-seek">
              <WaveformPart
                peaks={peaks}
                value={position}
                duration={duration}
                onSeek={onSeek}
                formatValueText={formatValueText}
                label={text.seek}
              />
              <div className="mk-player-card-times" dir="ltr" aria-hidden="true">
                <span>{formatMediaTime(position)}</span>
                <span>{formatMediaTime(duration)}</span>
              </div>
            </div>
            <div className="mk-player-card-controls" dir="ltr">
              {onPrevious ? (
                <button
                  type="button"
                  className="mk-player-card-skip"
                  aria-label={text.previous}
                  onClick={onPrevious}
                >
                  <SkipBack size={20} fill="currentColor" stroke="currentColor" strokeWidth={2} aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                className="mk-player-card-play"
                aria-label={playing ? text.pause : text.play}
                onClick={() => onPlayingChange(!playing)}
              >
                {playing ? (
                  <Pause size={20} fill="currentColor" stroke="none" aria-hidden="true" />
                ) : (
                  <Play size={20} fill="currentColor" stroke="none" aria-hidden="true" />
                )}
              </button>
              {onNext ? (
                <button
                  type="button"
                  className="mk-player-card-skip"
                  aria-label={text.next}
                  onClick={onNext}
                >
                  <SkipForward size={20} fill="currentColor" stroke="currentColor" strokeWidth={2} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
