export type TrackListMode = 'light' | 'dark';
export type TrackListTone = 'azure' | 'amber' | 'jade';

export interface TrackListPalette {
  surfaceTop: string;
  surfaceBottom: string;
  well: string;
  fgPrimary: string;
  fgSecondary: string;
  accent: string;
  glow: string;
  rimBottom: string;
}

const PALETTES: Record<TrackListMode, Record<TrackListTone, TrackListPalette>> = {
  light: {
    azure: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      accent: '#2F56D9',
      glow: '#5B84FF',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
    },
    amber: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      accent: '#A85B00',
      glow: '#F0A040',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
    },
    jade: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      accent: '#0B7A60',
      glow: '#2FBF9B',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
    },
  },
  dark: {
    azure: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      accent: '#9DB4FF',
      glow: '#4C78FF',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
    },
    amber: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      accent: '#FFC46B',
      glow: '#D98522',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
    },
    jade: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      accent: '#7DE8CC',
      glow: '#1FA888',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
    },
  },
};

export function getTrackListPalette(mode: TrackListMode, tone: TrackListTone): TrackListPalette {
  return PALETTES[mode][tone];
}
