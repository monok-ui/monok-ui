/** Shared pure helpers for media components (Waveform, PlayerCard, TrackList, GlowTile). */

/** Seconds as `3:42`, or `1:02:07` from one hour on. */
export function formatMediaTime(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

export function clampMediaValue(value: number, max: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
}

export function buildWaveformPath(peaks: readonly number[]): string {
  return peaks
    .map((peak, index) => {
      const half = Math.max(clampMediaValue(peak, 1), 0.05) * 47;
      return `M${index + 0.5} ${(50 - half).toFixed(1)}V${(50 + half).toFixed(1)}`;
    })
    .join('');
}

export const WAVEFORM_KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 6,
  PageDown: -6,
};

/** How far a finger moves before its direction counts: sideways seeks, up or down scrolls the page. */
export const WAVEFORM_TOUCH_SLOP = 6;

export interface PlayerCardLabels {
  nowPlaying: string;
  play: string;
  pause: string;
  previous: string;
  next: string;
  seek: string;
}

export interface TrackListLabels {
  play: string;
  pause: string;
}

export const DEFAULT_PLAYER_CARD_LABELS: PlayerCardLabels = {
  nowPlaying: 'Now playing',
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous track',
  next: 'Next track',
  seek: 'Seek',
};

export const DEFAULT_TRACK_LIST_LABELS: TrackListLabels = {
  play: 'Play',
  pause: 'Pause',
};

export const MEDIA_ICON_PATHS = {
  play: 'M8 5.3v13.4a1 1 0 0 0 1.53.85l10.6-6.7a1 1 0 0 0 0-1.7L9.53 4.45A1 1 0 0 0 8 5.3Z',
  pause:
    'M7.5 5h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm7 0h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  previous:
    'M6 5a1 1 0 0 1 1 1v12a1 1 0 1 1-2 0V6a1 1 0 0 1 1-1Zm13 1.3v11.4a1 1 0 0 1-1.54.84l-8.8-5.7a1 1 0 0 1 0-1.68l8.8-5.7A1 1 0 0 1 19 6.3Z',
  next: 'M18 5a1 1 0 0 0-1 1v12a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1ZM5 6.3v11.4a1 1 0 0 0 1.54.84l8.8-5.7a1 1 0 0 0 0-1.68l-8.8-5.7A1 1 0 0 0 5 6.3Z',
} as const;
