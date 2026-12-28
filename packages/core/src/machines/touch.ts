/** Sizes and distances of touch components, the same on every platform. */

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const SWIPE_ACTION_SIZE = 50;
export const SWIPE_ACTION_GAP = 12;
export const SWIPE_ACTION_PADDING = 12;
export const SWIPE_FULL_RATIO = 0.65;
export const SWIPE_VELOCITY_OPEN = 300;
export const SWIPE_VELOCITY_CLOSE = 250;
export const SWIPE_RESISTANCE_POWER = 0.8;

/** Width of the actions on one side of a row. */
export function swipeSideWidth(count: number): number {
  if (count <= 0) return 0;
  return count * SWIPE_ACTION_SIZE + (count - 1) * SWIPE_ACTION_GAP + SWIPE_ACTION_PADDING * 2;
}

/** Past the actions' width, extra pull yields with power 0.8. */
export function applySwipeResistance(raw: number, maxWidth: number): number {
  if (raw > maxWidth) return maxWidth + Math.pow(raw - maxWidth, SWIPE_RESISTANCE_POWER);
  if (raw < -maxWidth) return -maxWidth - Math.pow(-raw - maxWidth, SWIPE_RESISTANCE_POWER);
  return raw;
}

export const PAGE_CONTROL_MAX_DOTS = 9;

export interface PageControlDotInfo {
  index: number;
  active: boolean;
  edge?: 'small' | 'tiny';
}

export function computePageControlDots(count: number, activePage: number): PageControlDotInfo[] {
  const safeCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  if (safeCount === 0) return [];
  const active = clamp(Math.floor(activePage), 0, safeCount - 1);

  if (safeCount <= PAGE_CONTROL_MAX_DOTS) {
    return Array.from({ length: safeCount }, (_, index) => ({
      index,
      active: index === active,
    }));
  }

  const half = Math.floor(PAGE_CONTROL_MAX_DOTS / 2);
  let start = active - half;
  if (start < 0) start = 0;
  if (start + PAGE_CONTROL_MAX_DOTS > safeCount) start = safeCount - PAGE_CONTROL_MAX_DOTS;
  const end = start + PAGE_CONTROL_MAX_DOTS - 1;

  const dots: PageControlDotInfo[] = [];
  for (let i = start; i <= end; i += 1) {
    let edge: 'small' | 'tiny' | undefined;
    if (start > 0 && i === start) edge = 'tiny';
    else if (start > 0 && i === start + 1) edge = 'small';
    else if (end < safeCount - 1 && i === end) edge = 'tiny';
    else if (end < safeCount - 1 && i === end - 1) edge = 'small';
    dots.push({ index: i, active: i === active, edge });
  }
  return dots;
}

export const PTR_TRIGGER_DISTANCE = 44;
export const PTR_RESISTANCE_POWER = 0.85;
export const PTR_MAX_PULL = 120;

export function applyPullResistance(rawDiff: number): number {
  if (!Number.isFinite(rawDiff) || rawDiff <= 0) return 0;
  return Math.min(PTR_MAX_PULL, Math.pow(rawDiff, PTR_RESISTANCE_POWER));
}

export const NOTIFICATION_RESISTANCE_POWER = 0.8;
export const NOTIFICATION_FLICK_MS = 300;
export const NOTIFICATION_FLICK_PX = 10;

export function applyNotificationResistance(dy: number): number {
  return dy > 0 ? Math.pow(dy, NOTIFICATION_RESISTANCE_POWER) : dy;
}

export const DEFAULT_COLOR_SWATCHES: readonly string[] = [
  '#FF3B30',
  '#FF9500',
  '#FFD60A',
  '#34C759',
  '#32ADE6',
  '#007AFF',
  '#5856D6',
  '#AF52DE',
  '#FF2D55',
  '#8E8E93',
];

const HEX6_RE = /^#([0-9a-fA-F]{6})$/;
const HEX3_RE = /^#([0-9a-fA-F]{3})$/;

/** Normalizes `#rgb` or `#rrggbb` to uppercase `#RRGGBB`. */
export function normalizeHexColor(input: string | undefined, fallback = '#007AFF'): string {
  if (!input) return fallback;
  const trimmed = input.trim();
  const six = HEX6_RE.exec(trimmed);
  if (six) return `#${six[1]!.toUpperCase()}`;
  const three = HEX3_RE.exec(trimmed);
  if (three) {
    const [r, g, b] = three[1]!.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

export const LIST_INDEX_ITEM_HEIGHT = 14;

export interface ListIndexItem {
  /** Identifies the section. */
  id: string;
  /** Letter that is shown. */
  label: string;
}

export type ListIndexDisplayEntry =
  | { kind: 'item'; item: ListIndexItem; index: number }
  | { kind: 'dot'; key: string };

/**
 * When every letter fits at `itemHeight`, shows all of them.
 * Otherwise shows every second one (or fewer in very short containers) with a dot between.
 */
export function buildListIndexEntries(
  items: readonly ListIndexItem[],
  height: number,
  itemHeight = LIST_INDEX_ITEM_HEIGHT
): ListIndexDisplayEntry[] {
  const total = items.length;
  if (total === 0) return [];
  const maxSlots = Math.max(1, Math.floor(height / itemHeight));
  if (height <= 0 || total <= maxSlots) {
    return items.map((item, index) => ({ kind: 'item', item, index }));
  }
  const maxShown = Math.max(2, Math.floor((maxSlots + 1) / 2));
  const step = Math.max(2, Math.ceil((total - 1) / Math.max(1, maxShown - 1)));
  const entries: ListIndexDisplayEntry[] = [];
  for (let i = 0; i < total; i += step) {
    if (entries.length > 0) entries.push({ kind: 'dot', key: `dot-${i}` });
    entries.push({ kind: 'item', item: items[i]!, index: i });
  }
  const last = entries[entries.length - 1];
  if (last?.kind === 'item' && last.index !== total - 1) {
    entries.push({ kind: 'dot', key: `dot-end` });
    entries.push({ kind: 'item', item: items[total - 1]!, index: total - 1 });
  }
  return entries;
}
