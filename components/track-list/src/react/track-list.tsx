'use client';

import * as React from 'react';
import Play from 'lucide-react/icons/play';
import { formatMediaTime } from '../shared/audio.js';
import { DEFAULT_TRACK_LIST_LABELS, type TrackListLabels } from '../shared/labels.js';
import type { TrackListMode, TrackListTone } from '../shared/theme.js';

export type { TrackListLabels, TrackListMode, TrackListTone };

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
  labels?: Partial<TrackListLabels>;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: TrackListMode;
  /** Preset color of the glow and current mark. Defaults to `azure`. */
  tone?: TrackListTone;
}

/** Tracks to choose from, with moving bars on the one that plays. */
export const TrackList = React.forwardRef<HTMLUListElement, TrackListProps>(function TrackList(
  { tracks, currentId, playing = false, onTrackPress, labels, mode, tone = 'azure', className, ...rest },
  ref
) {
  const text = { ...DEFAULT_TRACK_LIST_LABELS, ...labels };
  const classes = className ? `mk-track-list ${className}` : 'mk-track-list';
  return (
    <ul {...rest} ref={ref} role="list" className={classes} data-mode={mode} data-tone={tone}>
      {tracks.map((track) => {
        const current = track.id === currentId;
        return (
          <li key={track.id} className="mk-track-list-item">
            <button
              type="button"
              className="mk-track-list-row"
              aria-current={current ? 'true' : undefined}
              onClick={() => onTrackPress(track.id)}
            >
              <span className="mk-track-list-hidden">
                {current && playing ? text.pause : text.play}{' '}
              </span>
              {track.cover ? (
                <span className="mk-track-list-cover">{track.cover}</span>
              ) : null}
              <span className="mk-track-list-text">
                <span className="mk-track-list-title">{track.title} </span>
                <span className="mk-track-list-artist">{track.artist} </span>
              </span>
              <span className="mk-track-list-time">{formatMediaTime(track.duration)}</span>
              <span className="mk-track-list-mark" data-moving={current && playing ? '' : undefined}>
                {current ? (
                  // monok-graphic: moving equalizer bars for the current track
                  <svg className="mk-track-list-bars" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                    <path d="M2 8v4" />
                    <path d="M6 5v10" />
                    <path d="M10 2v16" />
                    <path d="M14 5v10" />
                    <path d="M18 8v4" />
                  </svg>
                ) : (
                  <Play size={20} fill="currentColor" stroke="none" aria-hidden="true" />
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
});
