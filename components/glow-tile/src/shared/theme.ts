export type GlowTileMode = 'light' | 'dark';
export type GlowTileTone = 'azure' | 'amber' | 'jade';

export interface GlowTilePalette {
  surfaceTop: string;
  surfaceBottom: string;
  fgPrimary: string;
  rimTop: string;
  rimBottom: string;
  glow: string;
}

const PALETTES: Record<GlowTileMode, Record<GlowTileTone, GlowTilePalette>> = {
  light: {
    azure: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      fgPrimary: '#17171B',
      rimTop: 'rgba(23, 23, 27, 0.09)',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      glow: '#5B84FF',
    },
    amber: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      fgPrimary: '#17171B',
      rimTop: 'rgba(23, 23, 27, 0.09)',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      glow: '#F0A040',
    },
    jade: {
      surfaceTop: '#FFFFFF',
      surfaceBottom: '#F1F1F5',
      fgPrimary: '#17171B',
      rimTop: 'rgba(23, 23, 27, 0.09)',
      rimBottom: 'rgba(23, 23, 27, 0.2)',
      glow: '#2FBF9B',
    },
  },
  dark: {
    azure: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      fgPrimary: '#FAFAFC',
      rimTop: 'rgba(255, 255, 255, 0.28)',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      glow: '#4C78FF',
    },
    amber: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      fgPrimary: '#FAFAFC',
      rimTop: 'rgba(255, 255, 255, 0.28)',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      glow: '#D98522',
    },
    jade: {
      surfaceTop: '#2D2D33',
      surfaceBottom: '#17171B',
      fgPrimary: '#FAFAFC',
      rimTop: 'rgba(255, 255, 255, 0.28)',
      rimBottom: 'rgba(255, 255, 255, 0.1)',
      glow: '#1FA888',
    },
  },
};

export function getGlowTilePalette(mode: GlowTileMode, tone: GlowTileTone): GlowTilePalette {
  return PALETTES[mode][tone];
}
