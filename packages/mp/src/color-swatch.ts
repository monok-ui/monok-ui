export type MpSwatchDirection = 'ltr' | 'rtl';

export interface MpRgbColor {
  r: number;
  g: number;
  b: number;
}

export interface MpColorSwatchItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface MpNormalizedColorSwatch {
  value: string;
  label: string;
  textColor: '#111318' | '#FFFFFF';
  disabled: boolean;
  selected: boolean;
  focused: boolean;
}

export interface MpColorSwatchOptions {
  swatches: readonly MpColorSwatchItem[];
  defaultValue?: string | null;
  columns?: number;
  direction?: MpSwatchDirection;
  disabled?: boolean;
  onValueChange?: (hex: string, item: MpColorSwatchItem) => void;
}

export interface MpColorSwatchSnapshot {
  selectedValue: string | null;
  focusedIndex: number;
  columns: number;
  direction: MpSwatchDirection;
  items: MpNormalizedColorSwatch[];
  disabled: boolean;
}

export interface MpColorSwatchModel {
  getSnapshot(): MpColorSwatchSnapshot;
  subscribe(listener: (snapshot: MpColorSwatchSnapshot) => void): () => void;
  select(value: string): boolean;
  selectIndex(index: number): boolean;
  focusIndex(index: number): boolean;
  handleKey(key: string): boolean;
  setDirection(direction: MpSwatchDirection): boolean;
  setColumns(columns: number): boolean;
  setDisabled(disabled: boolean): boolean;
}

export function parseMpHexColor(input: string): MpRgbColor | null {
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

export function formatMpHexColor(rgb: MpRgbColor): string {
  const clamp = (n: number) =>
    Number.isFinite(n) ? Math.min(255, Math.max(0, Math.round(n))) : 0;
  const hex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${hex(rgb.r)}${hex(rgb.g)}${hex(rgb.b)}`;
}

export function normalizeMpHexColor(raw: string): string {
  const parsed = parseMpHexColor(raw);
  return parsed ? formatMpHexColor(parsed) : raw.trim().toUpperCase();
}

/**
 * WCAG 2.1 relative luminance using the standard `0.04045` sRGB linear threshold.
 */
export function getMpRelativeLuminance(rgb: MpRgbColor): number {
  const lin = (channel: number) => {
    const s = Math.min(1, Math.max(0, Number.isFinite(channel) ? channel / 255 : 0));
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

export function getMpContrastRatioHex(fgHex: string, bgHex: string): number | null {
  const fg = parseMpHexColor(fgHex);
  const bg = parseMpHexColor(bgHex);
  if (!fg || !bg) return null;
  const l1 = getMpRelativeLuminance(fg);
  const l2 = getMpRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function pickMpReadableCheckColor(bgHex: string): '#111318' | '#FFFFFF' {
  const darkRatio = getMpContrastRatioHex('#111318', bgHex) ?? 0;
  const lightRatio = getMpContrastRatioHex('#FFFFFF', bgHex) ?? 0;
  return lightRatio >= darkRatio ? '#FFFFFF' : '#111318';
}

function safeColumns(raw?: number): number {
  if (raw === undefined || !Number.isFinite(raw)) return 4;
  return Math.max(1, Math.floor(raw));
}

/**
 * Pure zero-DOM ES2022 ColorSwatchPicker roving-grid model safe for uni-app and
 * WeChat Mini-Program runtimes. Provides hex normalization, WCAG 2.1 `0.04045`
 * readable checkmark contrast, RTL horizontal arrow mirroring, and disabled skipping.
 */
export function createMpColorSwatchModel(options: MpColorSwatchOptions): MpColorSwatchModel {
  const swatches = options.swatches.slice();
  let selectedValue: string | null = options.defaultValue
    ? normalizeMpHexColor(options.defaultValue)
    : null;
  let columns = safeColumns(options.columns);
  let direction: MpSwatchDirection = options.direction === 'rtl' ? 'rtl' : 'ltr';
  let disabled = Boolean(options.disabled);
  const firstEnabled = swatches.findIndex((s) => !s.disabled);
  let focusedIndex = swatches.length === 0 ? -1 : Math.max(0, firstEnabled);
  const listeners = new Set<(snapshot: MpColorSwatchSnapshot) => void>();

  const getSnapshot = (): MpColorSwatchSnapshot => {
    const safeFocused =
      swatches.length === 0 ? -1 : Math.max(0, Math.min(swatches.length - 1, focusedIndex));
    return {
      selectedValue,
      focusedIndex: safeFocused,
      columns,
      direction,
      disabled,
      items: swatches.map((item, idx) => {
        const norm = normalizeMpHexColor(item.value);
        return {
          value: norm,
          label: item.label.trim() || norm,
          textColor: pickMpReadableCheckColor(norm),
          disabled: disabled || Boolean(item.disabled),
          selected: selectedValue !== null && norm === selectedValue,
          focused: idx === safeFocused,
        };
      }),
    };
  };

  const emit = (): void => {
    const snapshot = getSnapshot();
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const findNextEnabled = (start: number, step: -1 | 1): number => {
    let idx = start;
    for (let i = 0; i < swatches.length; i += 1) {
      idx += step;
      if (idx < 0 || idx >= swatches.length) return start;
      if (!swatches[idx]?.disabled) return idx;
    }
    return start;
  };

  const selectIndex = (index: number): boolean => {
    if (disabled || index < 0 || index >= swatches.length) return false;
    const item = swatches[index]!;
    if (item.disabled) return false;
    const norm = normalizeMpHexColor(item.value);
    selectedValue = norm;
    focusedIndex = index;
    options.onValueChange?.(norm, item);
    emit();
    return true;
  };

  const select = (value: string): boolean => {
    if (disabled) return false;
    const normTarget = normalizeMpHexColor(value);
    const idx = swatches.findIndex((s) => normalizeMpHexColor(s.value) === normTarget);
    if (idx < 0) return false;
    return selectIndex(idx);
  };

  const focusIndex = (index: number): boolean => {
    if (disabled || index < 0 || index >= swatches.length) return false;
    if (swatches[index]?.disabled) return false;
    if (focusedIndex === index) return false;
    focusedIndex = index;
    emit();
    return true;
  };

  const handleKey = (key: string): boolean => {
    if (disabled || swatches.length === 0) return false;
    const currentIdx = Math.max(0, Math.min(swatches.length - 1, focusedIndex));

    if (key === 'ArrowRight') {
      const next = findNextEnabled(currentIdx, direction === 'rtl' ? -1 : 1);
      if (next !== focusedIndex) {
        focusedIndex = next;
        emit();
      }
      return true;
    }
    if (key === 'ArrowLeft') {
      const next = findNextEnabled(currentIdx, direction === 'rtl' ? 1 : -1);
      if (next !== focusedIndex) {
        focusedIndex = next;
        emit();
      }
      return true;
    }
    if (key === 'ArrowDown') {
      const target = Math.min(swatches.length - 1, currentIdx + columns);
      let next = target;
      if (swatches[target]?.disabled) {
        const forward = findNextEnabled(target, 1);
        next = forward !== target ? forward : currentIdx;
      }
      if (next !== focusedIndex) {
        focusedIndex = next;
        emit();
      }
      return true;
    }
    if (key === 'ArrowUp') {
      const target = Math.max(0, currentIdx - columns);
      let next = target;
      if (swatches[target]?.disabled) {
        const backward = findNextEnabled(target, -1);
        next = backward !== target ? backward : currentIdx;
      }
      if (next !== focusedIndex) {
        focusedIndex = next;
        emit();
      }
      return true;
    }
    if (key === 'Home') {
      const first = swatches.findIndex((s) => !s.disabled);
      if (first >= 0 && first !== focusedIndex) {
        focusedIndex = first;
        emit();
      }
      return true;
    }
    if (key === 'End') {
      for (let i = swatches.length - 1; i >= 0; i -= 1) {
        if (!swatches[i]?.disabled) {
          if (i !== focusedIndex) {
            focusedIndex = i;
            emit();
          }
          return true;
        }
      }
      return true;
    }
    if (key === 'Enter' || key === ' ') {
      return selectIndex(currentIdx);
    }

    return false;
  };

  const setDirection = (next: MpSwatchDirection): boolean => {
    const normalized: MpSwatchDirection = next === 'rtl' ? 'rtl' : 'ltr';
    if (normalized === direction) return false;
    direction = normalized;
    emit();
    return true;
  };

  const setColumns = (next: number): boolean => {
    const safe = safeColumns(next);
    if (safe === columns) return false;
    columns = safe;
    emit();
    return true;
  };

  const setDisabled = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit();
    return true;
  };

  const subscribe = (listener: (snapshot: MpColorSwatchSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    select,
    selectIndex,
    focusIndex,
    handleKey,
    setDirection,
    setColumns,
    setDisabled,
  };
}
