export type ThemePresetName = 'crisp' | 'matte' | 'warm';
export type ColorMode = 'light' | 'dark';

export interface ElevationSpec {
  css: string;
  rn: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface SpringSpec {
  cssEasing: string;
  durationMs: number;
  rn: {
    damping: number;
    stiffness: number;
    mass: number;
  };
}

export interface SemanticColors {
  canvas: string;
  surface: string;
  hover: string;
  well: string;
  fgPrimary: string;
  fgSecondary: string;
  fgMuted: string;
  primary: string;
  primaryTop: string;
  primaryBottom: string;
  primaryFg: string;
  primarySoft: string;
  inkTop: string;
  inkBottom: string;
  inkFg: string;
  success: string;
  successTop: string;
  successBottom: string;
  successSoft: string;
  amber: string;
  amberSoft: string;
  violet: string;
  violetSoft: string;
  hairline: string;
  border: string;
  backdrop: string;
}

export interface ThemeTokens {
  preset: ThemePresetName;
  mode: ColorMode;
  colors: SemanticColors;
  radii: {
    card: number;
    inner: number;
    button: number;
    control: number;
    pill: number;
  };
  spacing: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
    6: number;
  };
  typography: {
    fontSans: string;
    sizeXs: number;
    sizeSm: number;
    sizeMd: number;
    sizeLg: number;
    sizeXl: number;
  };
  elevations: {
    card: ElevationSpec;
    floating: ElevationSpec;
    primaryButton: ElevationSpec;
    inkButton: ElevationSpec;
    thumb: ElevationSpec;
    grooveCss: string;
  };
  motion: {
    snappy: SpringSpec;
    bouncy: SpringSpec;
    sheet: SpringSpec;
  };
}

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
} as const;

export const typography = {
  fontSans:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Plus Jakarta Sans", "Inter", "PingFang SC", sans-serif',
  sizeXs: 11,
  sizeSm: 12.5,
  sizeMd: 14,
  sizeLg: 16,
  sizeXl: 22,
} as const;

export const motion: ThemeTokens['motion'] = {
  snappy: {
    cssEasing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationMs: 240,
    rn: { damping: 24, stiffness: 320, mass: 0.9 },
  },
  bouncy: {
    cssEasing: 'cubic-bezier(0.34, 1.48, 0.64, 1)',
    durationMs: 360,
    rn: { damping: 18, stiffness: 280, mass: 0.85 },
  },
  sheet: {
    cssEasing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    durationMs: 440,
    rn: { damping: 28, stiffness: 260, mass: 1 },
  },
};

export const presetRadii: Record<ThemePresetName, ThemeTokens['radii']> = {
  crisp: { card: 22, inner: 13, button: 9999, control: 12, pill: 9999 },
  matte: { card: 18, inner: 11, button: 12, control: 10, pill: 9999 },
  warm: { card: 24, inner: 14, button: 9999, control: 13, pill: 9999 },
};

const crispLight: ThemeTokens = {
  preset: 'crisp',
  mode: 'light',
  colors: {
    canvas: '#F2F3F7',
    surface: '#FFFFFF',
    hover: '#F7F8FA',
    well: '#ECEEF2',
    fgPrimary: '#111318',
    fgSecondary: '#5D6472',
    fgMuted: '#9299A8',
    primary: '#007AFF',
    primaryTop: '#1E8BFF',
    primaryBottom: '#0070EE',
    primaryFg: '#FFFFFF',
    primarySoft: '#EBF4FF',
    inkTop: '#272A33',
    inkBottom: '#14161B',
    inkFg: '#FFFFFF',
    success: '#24B45A',
    successTop: '#32C96B',
    successBottom: '#20AA54',
    successSoft: '#E9F9EF',
    amber: '#F59E0B',
    amberSoft: '#FEF5E6',
    violet: '#6366F1',
    violetSoft: '#EEF0FF',
    hairline: 'rgba(17, 19, 24, 0.065)',
    border: 'rgba(17, 19, 24, 0.075)',
    backdrop: 'rgba(17, 19, 24, 0.42)',
  },
  radii: presetRadii.crisp,
  spacing,
  typography,
  elevations: {
    card: {
      css: '0 0.5px 1px rgba(17, 19, 24, 0.05), 0 2px 6px rgba(17, 19, 24, 0.03), 0 12px 28px -12px rgba(17, 19, 24, 0.09)',
      rn: { shadowColor: '#111318', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
    },
    floating: {
      css: '0 0.5px 1px rgba(17, 19, 24, 0.06), 0 8px 24px -6px rgba(17, 19, 24, 0.14)',
      rn: { shadowColor: '#111318', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 8 },
    },
    primaryButton: {
      css: '0 1px 2px rgba(0, 60, 140, 0.2), 0 6px 14px -4px rgba(0, 122, 255, 0.42), inset 0 1px 0.5px rgba(255, 255, 255, 0.32), inset 0 -1px 0.5px rgba(0, 0, 0, 0.14)',
      rn: { shadowColor: '#007AFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
    },
    inkButton: {
      css: '0 1px 2px rgba(0, 0, 0, 0.22), 0 6px 14px -4px rgba(17, 19, 24, 0.34), inset 0 1px 0.5px rgba(255, 255, 255, 0.18), inset 0 -1px 0.5px rgba(0, 0, 0, 0.3)',
      rn: { shadowColor: '#111318', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.24, shadowRadius: 10, elevation: 4 },
    },
    thumb: {
      css: '0 0.5px 1px rgba(0, 0, 0, 0.14), 0 3px 7px rgba(0, 0, 0, 0.2)',
      rn: { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
    },
    grooveCss: 'inset 0 1px 2.5px rgba(17, 19, 24, 0.12)',
  },
  motion,
};

const crispDark: ThemeTokens = {
  ...crispLight,
  mode: 'dark',
  colors: {
    canvas: '#111216',
    surface: '#1B1D24',
    hover: '#22252E',
    well: '#272B35',
    fgPrimary: '#F5F6FA',
    fgSecondary: '#9EA5B5',
    fgMuted: '#697082',
    primary: '#0A84FF',
    primaryTop: '#2493FF',
    primaryBottom: '#0677EB',
    primaryFg: '#FFFFFF',
    primarySoft: '#172B47',
    inkTop: '#FFFFFF',
    inkBottom: '#E7E9F0',
    inkFg: '#111216',
    success: '#30D158',
    successTop: '#3EE067',
    successBottom: '#26BC4C',
    successSoft: '#142D1E',
    amber: '#FF9F0A',
    amberSoft: '#302412',
    violet: '#818CF8',
    violetSoft: '#1F2242',
    hairline: 'rgba(255, 255, 255, 0.065)',
    border: 'rgba(255, 255, 255, 0.08)',
    backdrop: 'rgba(0, 0, 0, 0.62)',
  },
  elevations: {
    ...crispLight.elevations,
    card: {
      css: '0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 28px -12px rgba(0, 0, 0, 0.6), inset 0 0.5px 0 rgba(255, 255, 255, 0.08)',
      rn: { shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 5 },
    },
    floating: {
      css: '0 10px 28px -6px rgba(0, 0, 0, 0.65), inset 0 0.5px 0 rgba(255, 255, 255, 0.1)',
      rn: { shadowColor: '#000000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.55, shadowRadius: 24, elevation: 10 },
    },
    grooveCss: 'inset 0 1px 3px rgba(0, 0, 0, 0.45)',
  },
};

const matteDark: ThemeTokens = {
  ...crispDark,
  preset: 'matte',
  mode: 'dark',
  radii: presetRadii.matte,
  colors: {
    ...crispDark.colors,
    canvas: '#0A0B0E',
    surface: '#15171D',
    hover: '#1C1F27',
    well: '#232731',
    fgPrimary: '#F7F8FB',
    fgSecondary: '#989FAD',
    fgMuted: '#636A79',
    primary: '#3B82F6',
    primaryTop: '#5294FF',
    primaryBottom: '#2B72EB',
    primarySoft: '#152542',
    inkTop: '#FFFFFF',
    inkBottom: '#E4E7EE',
    inkFg: '#0A0B0E',
  },
};

const matteLight: ThemeTokens = {
  ...crispLight,
  preset: 'matte',
  mode: 'light',
  radii: presetRadii.matte,
  colors: {
    ...crispLight.colors,
    canvas: '#EAECEF',
    surface: '#FFFFFF',
    hover: '#F5F6F8',
    well: '#E5E7EC',
    fgPrimary: '#0F1116',
    primary: '#2563EB',
    primaryTop: '#3B76F6',
    primaryBottom: '#1D56D8',
    primarySoft: '#E8F0FE',
  },
};

const warmLight: ThemeTokens = {
  ...crispLight,
  preset: 'warm',
  mode: 'light',
  radii: presetRadii.warm,
  colors: {
    ...crispLight.colors,
    canvas: '#F4F1EA',
    surface: '#FFFFFF',
    hover: '#FAF8F4',
    well: '#EAE5DC',
    fgPrimary: '#1C1917',
    fgSecondary: '#625B53',
    fgMuted: '#968E83',
    primary: '#E54D35',
    primaryTop: '#F05E47',
    primaryBottom: '#D9412A',
    primarySoft: '#FDECE9',
    inkTop: '#302B27',
    inkBottom: '#1A1715',
    inkFg: '#FAF8F5',
    success: '#168A47',
    successTop: '#21A157',
    successBottom: '#147E40',
    successSoft: '#E8F6EE',
    hairline: 'rgba(28, 25, 23, 0.068)',
    border: 'rgba(28, 25, 23, 0.08)',
  },
  elevations: {
    ...crispLight.elevations,
    primaryButton: {
      css: '0 1px 2px rgba(160, 40, 20, 0.22), 0 6px 14px -4px rgba(229, 77, 53, 0.4), inset 0 1px 0.5px rgba(255, 255, 255, 0.32), inset 0 -1px 0.5px rgba(0, 0, 0, 0.14)',
      rn: { shadowColor: '#E54D35', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
    },
  },
};

const warmDark: ThemeTokens = {
  ...crispDark,
  preset: 'warm',
  mode: 'dark',
  radii: presetRadii.warm,
  colors: {
    ...crispDark.colors,
    canvas: '#151311',
    surface: '#1F1C19',
    hover: '#27231F',
    well: '#2E2924',
    fgPrimary: '#F7F4EE',
    fgSecondary: '#ADA59A',
    fgMuted: '#7A7268',
    primary: '#F25C43',
    primaryTop: '#FF7058',
    primaryBottom: '#E34C33',
    primarySoft: '#381F1A',
    inkTop: '#FBF9F5',
    inkBottom: '#E8E2D8',
    inkFg: '#151311',
    hairline: 'rgba(247, 244, 238, 0.068)',
    border: 'rgba(247, 244, 238, 0.085)',
  },
};

export const themes: Record<ThemePresetName, Record<ColorMode, ThemeTokens>> = {
  crisp: { light: crispLight, dark: crispDark },
  matte: { light: matteLight, dark: matteDark },
  warm: { light: warmLight, dark: warmDark },
};

export function resolveTheme(preset: ThemePresetName = 'crisp', mode: ColorMode = 'light'): ThemeTokens {
  return themes[preset][mode];
}
