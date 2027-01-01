'use client';

import * as React from 'react';
import { DEFAULT_TRACK_LIST_LABELS, formatMediaTime } from '@monok-ui/dom';
import { PlayIcon } from './internal/audio-icons.js';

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
  labels?: Partial<typeof DEFAULT_TRACK_LIST_LABELS>;
}

/** Tracks to choose from, with moving bars on the one that plays. */
export const TrackList = React.forwardRef<HTMLUListElement, TrackListProps>(function TrackList(
  { tracks, currentId, playing = false, onTrackPress, labels, className, ...rest },
  ref
) {
  const text = { ...DEFAULT_TRACK_LIST_LABELS, ...labels };
  return (
    <ul {...rest} ref={ref} role="list" data-scope="track-list" data-part="root" className={className}>
      {tracks.map((track) => {
        const current = track.id === currentId;
        return (
          <li key={track.id} data-scope="track-list" data-part="item">
            <button
              type="button"
              data-scope="track-list"
              data-part="row"
              aria-current={current ? 'true' : undefined}
              onClick={() => onTrackPress(track.id)}
            >
              <span data-scope="track-list" data-part="hidden">
                {current && playing ? text.pause : text.play}{' '}
              </span>
              {track.cover ? (
                <span data-scope="track-list" data-part="cover">
                  {track.cover}
                </span>
              ) : null}
              <span data-scope="track-list" data-part="text">
                <span data-scope="track-list" data-part="title">
                  {track.title}{' '}
                </span>
                <span data-scope="track-list" data-part="artist">
                  {track.artist}{' '}
                </span>
              </span>
              <span data-scope="track-list" data-part="time">
                {formatMediaTime(track.duration)}
              </span>
              <span data-scope="track-list" data-part="mark" data-moving={current && playing ? '' : undefined}>
                {current ? (
                  <svg data-scope="track-list" data-part="bars" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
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
