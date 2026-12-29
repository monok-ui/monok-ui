'use client';

import * as React from 'react';
import { formatTime } from './format-time';
import { NextIcon, PauseIcon, PlayIcon, PreviousIcon } from './icons';
import { Waveform, type WaveformProps } from './Waveform';
import './nocturne.css';
import './player-card.css';

const defaultLabels = {
  nowPlaying: 'Now playing',
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous track',
  next: 'Next track',
  seek: 'Seek',
};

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
  /** Bar heights from 0 to 1. See `Waveform`. */
  peaks: readonly number[];
  /** Shows the button for the previous track. */
  onPrevious?: () => void;
  /** Shows the button for the next track. */
  onNext?: () => void;
  /** Texts for other languages: `nowPlaying`, `play`, `pause`, `previous`, `next` and `seek`. */
  labels?: Partial<typeof defaultLabels>;
  /** What screen readers say for the position, for other languages. */
  formatValueText?: WaveformProps['formatValueText'];
}

/**
 * Fits the width it gets: a cover with a play button, a player below its cover, or a player beside it.
 * It plays no sound. Connect it to your audio element.
 */
export const PlayerCard = React.forwardRef<HTMLElement, PlayerCardProps>(function PlayerCard(
  { title, subtitle, cover, playing, onPlayingChange, position, duration, onSeek, peaks, onPrevious, onNext, labels, formatValueText, className, ...rest },
  ref
) {
  const text = { ...defaultLabels, ...labels };
  return (
    <section aria-label={title} {...rest} ref={ref} className={['mk-player-card', className].filter(Boolean).join(' ')}>
      <div className="mk-player-card__frame">
        <div className="mk-player-card__panel">
          <div className="mk-player-card__cover">{cover}</div>
          <div className="mk-player-card__body">
            <div className="mk-player-card__text">
              <p className="mk-player-card__eyebrow">{text.nowPlaying}</p>
              <p className="mk-player-card__title">{title}</p>
              {subtitle ? <p className="mk-player-card__subtitle">{subtitle}</p> : null}
            </div>
            <div className="mk-player-card__seek">
              <Waveform peaks={peaks} value={position} duration={duration} onSeek={onSeek} formatValueText={formatValueText} aria-label={text.seek} />
              <div className="mk-player-card__times" dir="ltr" aria-hidden="true">
                <span>{formatTime(position)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
            <div className="mk-player-card__controls" dir="ltr">
              {onPrevious ? (
                <button type="button" className="mk-player-card__skip" aria-label={text.previous} onClick={onPrevious}>
                  <PreviousIcon />
                </button>
              ) : null}
              <button
                type="button"
                className="mk-player-card__play"
                aria-label={playing ? text.pause : text.play}
                onClick={() => onPlayingChange(!playing)}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              {onNext ? (
                <button type="button" className="mk-player-card__skip" aria-label={text.next} onClick={onNext}>
                  <NextIcon />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
