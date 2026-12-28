'use client';

import * as React from 'react';
import { formatTime } from './format-time';
import { PlayIcon } from './icons';
import './nocturne.css';
import './track-list.css';

export interface Track {
  /** Identifies the track. */
  id: string;
  /** Title of the track. */
  title: string;
  /** Second line, such as the artist. */
  artist: string;
  /** Length in seconds. */
  duration: number;
  /** An image, usually with an empty `alt`, because the title is next to it. */
  cover?: React.ReactNode;
}

const defaultLabels = { play: 'Play', pause: 'Pause' };

export interface TrackListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> {
  /** Tracks in order. */
  tracks: readonly Track[];
  /** Id of the current track. */
  currentId?: string;
  /** Whether the current track is playing. */
  playing?: boolean;
  /** Called with the id of the pressed track. For the current one, play or pause it. */
  onTrackPress: (id: string) => void;
  /** Texts for screen readers in other languages: `play` and `pause`. */
  labels?: Partial<typeof defaultLabels>;
}

/** Tracks to choose from, with moving bars on the one that plays. */
export const TrackList = React.forwardRef<HTMLUListElement, TrackListProps>(function TrackList(
  { tracks, currentId, playing = false, onTrackPress, labels, className, ...rest },
  ref
) {
  const text = { ...defaultLabels, ...labels };
  return (
    <ul {...rest} ref={ref} role="list" className={['mk-track-list', className].filter(Boolean).join(' ')}>
      {tracks.map((track) => {
        const current = track.id === currentId;
        return (
          <li key={track.id} className="mk-track-list__item">
            <button
              type="button"
              className="mk-track-list__row"
              aria-current={current ? 'true' : undefined}
              onClick={() => onTrackPress(track.id)}
            >
              <span className="mk-track-list__hidden">{current && playing ? text.pause : text.play} </span>
              {track.cover ? <span className="mk-track-list__cover">{track.cover}</span> : null}
              <span className="mk-track-list__text">
                <span className="mk-track-list__title">{track.title} </span>
                <span className="mk-track-list__artist">{track.artist} </span>
              </span>
              <span className="mk-track-list__time">{formatTime(track.duration)}</span>
              <span className="mk-track-list__mark" data-moving={current && playing ? '' : undefined}>
                {current ? (
                  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M2 8v4" />
                    <path d="M6 5v10" />
                    <path d="M10 2v16" />
                    <path d="M14 5v10" />
                    <path d="M18 8v4" />
                  </svg>
                ) : (
                  <PlayIcon />
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
});
