export type PlayerCardMode = 'light' | 'dark';
export type PlayerCardTone = 'azure' | 'amber' | 'jade';

export interface PlayerCardPalette {
  surfaceTop: string;
  surfaceBottom: string;
  well: string;
  fgPrimary: string;
  fgSecondary: string;
  fgMuted: string;
  accent: string;
  rimBottom: string;
  actionTop: string;
  actionBottom: string;
  actionForeground: string;
}

const PALETTES: Record<PlayerCardMode, Record<PlayerCardTone, PlayerCardPalette>> = {
  light: {
    azure: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      fgMuted: '#64646F',
      accent: '#2F56D9',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      actionTop: '#34343B',
      actionBottom: '#17171B',
      actionForeground: '#FFFFFF',
    },
    amber: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      fgMuted: '#64646F',
      accent: '#A85B00',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      actionTop: '#34343B',
      actionBottom: '#17171B',
      actionForeground: '#FFFFFF',
    },
    jade: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      well: '#E6E6EC',
      fgPrimary: '#17171B',
      fgSecondary: '#55555F',
      fgMuted: '#64646F',
      accent: '#0B7A60',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      actionTop: '#34343B',
      actionBottom: '#17171B',
      actionForeground: '#FFFFFF',
    },
  },
  dark: {
    azure: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      fgMuted: '#8E8E99',
      accent: '#9DB4FF',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      actionTop: '#FFFFFF',
      actionBottom: '#E4E4EB',
      actionForeground: '#111114',
    },
    amber: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      fgMuted: '#8E8E99',
      accent: '#FFC46B',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      actionTop: '#FFFFFF',
      actionBottom: '#E4E4EB',
      actionForeground: '#111114',
    },
    jade: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      well: '#111114',
      fgPrimary: '#FAFAFC',
      fgSecondary: '#A9A9B4',
      fgMuted: '#8E8E99',
      accent: '#7DE8CC',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      actionTop: '#FFFFFF',
      actionBottom: '#E4E4EB',
      actionForeground: '#111114',
    },
  },
};

export function getPlayerCardPalette(mode: PlayerCardMode, tone: PlayerCardTone): PlayerCardPalette {
  return PALETTES[mode][tone];
}
