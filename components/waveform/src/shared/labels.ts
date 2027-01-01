import { formatMediaTime } from './audio.js';

export const DEFAULT_WAVEFORM_LABEL = 'Seek';

export function defaultFormatWaveformValueText(position: number, length: number): string {
  return `${formatMediaTime(position)} of ${formatMediaTime(length)}`;
}
