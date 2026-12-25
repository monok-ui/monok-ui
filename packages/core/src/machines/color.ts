/**
 * Pure zero-DOM color parsing, conversion & WCAG 2.1 contrast helpers
 * powering `ColorSwatch` and `ColorField` across Web, RN, and mini-programs.
 */
export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(input: string): RgbColor | null {
  const cleaned = input.trim().replace(/^#/, '');
  let full: string;
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    full = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  } else if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    full = cleaned;
  } else {
    return null;
  }
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function formatHexColor(rgb: RgbColor): string {
  const clamp = (n: number) =>
    Number.isFinite(n) ? Math.min(255, Math.max(0, Math.round(n))) : 0;
  const hex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${hex(rgb.r)}${hex(rgb.g)}${hex(rgb.b)}`;
}

export function relativeLuminance(rgb: RgbColor): number {
  const lin = (channel: number) => {
    const s = Math.min(1, Math.max(0, Number.isFinite(channel) ? channel / 255 : 0));
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

export function contrastRatioHex(fgHex: string, bgHex: string): number | null {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function pickReadableTextColor(bgHex: string): '#111318' | '#FFFFFF' {
  const darkRatio = contrastRatioHex('#111318', bgHex) ?? 0;
  const lightRatio = contrastRatioHex('#FFFFFF', bgHex) ?? 0;
  return lightRatio >= darkRatio ? '#FFFFFF' : '#111318';
}
