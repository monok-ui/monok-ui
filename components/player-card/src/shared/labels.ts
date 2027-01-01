import { formatMediaTime } from './audio.js';

export interface PlayerCardLabels {
  nowPlaying: string;
  play: string;
  pause: string;
  previous: string;
  next: string;
  seek: string;
}

export const DEFAULT_PLAYER_CARD_LABELS: PlayerCardLabels = {
  nowPlaying: 'Now playing',
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous track',
  next: 'Next track',
  seek: 'Seek',
};

export function defaultFormatPlayerCardValueText(position: number, length: number): string {
  return `${formatMediaTime(position)} of ${formatMediaTime(length)}`;
}
