export type WaveformMode = 'light' | 'dark';
export type WaveformTone = 'azure' | 'amber' | 'jade';

export interface WaveformPalette {
  fgMuted: string;
  accent: string;
}

const PALETTES: Record<WaveformMode, Record<WaveformTone, WaveformPalette>> = {
  light: {
    azure: { fgMuted: '#64646F', accent: '#2F56D9' },
    amber: { fgMuted: '#64646F', accent: '#A85B00' },
    jade: { fgMuted: '#64646F', accent: '#0B7A60' },
  },
  dark: {
    azure: { fgMuted: '#8E8E99', accent: '#9DB4FF' },
    amber: { fgMuted: '#8E8E99', accent: '#FFC46B' },
    jade: { fgMuted: '#8E8E99', accent: '#7DE8CC' },
  },
};

export function getWaveformPalette(mode: WaveformMode, tone: WaveformTone): WaveformPalette {
  return PALETTES[mode][tone];
}
