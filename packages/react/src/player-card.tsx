'use client';

import * as React from 'react';
import { DEFAULT_PLAYER_CARD_LABELS, formatMediaTime } from '@monok-ui/dom';
import { NextIcon, PauseIcon, PlayIcon, PreviousIcon } from './internal/audio-icons.js';
import { Waveform, type WaveformProps } from './waveform.js';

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
  labels?: Partial<typeof DEFAULT_PLAYER_CARD_LABELS>;
  /** What screen readers say for the position, for other languages. */
  formatValueText?: WaveformProps['formatValueText'];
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
    className,
    ...rest
  },
  ref
) {
  const text = { ...DEFAULT_PLAYER_CARD_LABELS, ...labels };
  return (
    <section
      aria-label={title}
      {...rest}
      ref={ref}
      data-scope="player-card"
      data-part="root"
      className={className}
    >
      <div data-scope="player-card" data-part="frame">
        <div data-scope="player-card" data-part="panel">
          <div data-scope="player-card" data-part="cover">
            {cover}
          </div>
          <div data-scope="player-card" data-part="body">
            <div data-scope="player-card" data-part="text">
              <p data-scope="player-card" data-part="eyebrow">
                {text.nowPlaying}
              </p>
              <p data-scope="player-card" data-part="title">
                {title}
              </p>
              {subtitle ? (
                <p data-scope="player-card" data-part="subtitle">
                  {subtitle}
                </p>
              ) : null}
            </div>
            <div data-scope="player-card" data-part="seek">
              <Waveform
                peaks={peaks}
                value={position}
                duration={duration}
                onSeek={onSeek}
                formatValueText={formatValueText}
                aria-label={text.seek}
              />
              <div data-scope="player-card" data-part="times" dir="ltr" aria-hidden="true">
                <span>{formatMediaTime(position)}</span>
                <span>{formatMediaTime(duration)}</span>
              </div>
            </div>
            <div data-scope="player-card" data-part="controls" dir="ltr">
              {onPrevious ? (
                <button
                  type="button"
                  data-scope="player-card"
                  data-part="skip"
                  aria-label={text.previous}
                  onClick={onPrevious}
                >
                  <PreviousIcon />
                </button>
              ) : null}
              <button
                type="button"
                data-scope="player-card"
                data-part="play"
                aria-label={playing ? text.pause : text.play}
                onClick={() => onPlayingChange(!playing)}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              {onNext ? (
                <button
                  type="button"
                  data-scope="player-card"
                  data-part="skip"
                  aria-label={text.next}
                  onClick={onNext}
                >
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
