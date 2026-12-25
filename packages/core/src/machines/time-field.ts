import { createStoreMachine, type Machine } from '../kernel.js';
import type { TextDirection } from './i18n.js';

export type TimeSegment = 'hour' | 'minute' | 'second';

export interface TimeFieldProps {
  defaultValue?: string;
  includeSeconds?: boolean;
  direction?: TextDirection;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}

export interface TimeFieldSnapshot {
  hour: number;
  minute: number;
  second: number;
  value: string;
  activeSegment: TimeSegment;
  segments: TimeSegment[];
  disabled: boolean;
}

export type TimeFieldEvent =
  | { type: 'FOCUS_SEGMENT'; segment: TimeSegment }
  | { type: 'STEP'; delta: -1 | 1; segment?: TimeSegment }
  | { type: 'SET_DIGIT'; digit: number; segment?: TimeSegment }
  | { type: 'KEY'; key: string }
  | { type: 'SET_VALUE'; value: string };

export type TimeFieldMachine = Machine<TimeFieldSnapshot, TimeFieldEvent, TimeFieldProps>;

interface TimeFieldInternalState {
  hour: number;
  minute: number;
  second: number;
  activeSegment: TimeSegment;
  pendingDigit: boolean;
  cachedKey: string;
  cachedSegments: TimeSegment[];
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function wrapRange(value: number, maxInclusive: number): number {
  const span = maxInclusive + 1;
  return ((value % span) + span) % span;
}

function parseTimeString(raw?: string): { hour: number; minute: number; second: number } | null {
  if (!raw) return null;
  const match = raw.trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = match[3] !== undefined ? Number(match[3]) : 0;
  if (!Number.isFinite(h) || !Number.isFinite(m) || !Number.isFinite(s)) return null;
  return {
    hour: Math.min(23, Math.max(0, h)),
    minute: Math.min(59, Math.max(0, m)),
    second: Math.min(59, Math.max(0, s)),
  };
}

function formatTime(h: number, m: number, s: number, includeSeconds: boolean): string {
  return includeSeconds ? `${pad2(h)}:${pad2(m)}:${pad2(s)}` : `${pad2(h)}:${pad2(m)}`;
}

function maxForSegment(seg: TimeSegment): number {
  return seg === 'hour' ? 23 : 59;
}

/**
 * Pure zero-DOM segmented TimeField state machine inspired by React Aria `<TimeField>`.
 * Supports RTL-mirrored ArrowLeft/ArrowRight segment traversal, Up/Down spin wrap,
 * Home/End jumps, and clean two-digit numeric entry without fragile cursor masks.
 */
export function createTimeFieldMachine(initialProps: TimeFieldProps = {}): TimeFieldMachine {
  const parsed = parseTimeString(initialProps.defaultValue) ?? { hour: 9, minute: 0, second: 0 };

  const project = (state: TimeFieldInternalState, props: TimeFieldProps): TimeFieldSnapshot => {
    const includeSeconds = Boolean(props.includeSeconds);
    const key = includeSeconds ? 'hms' : 'hm';
    if (state.cachedKey !== key) {
      state.cachedKey = key;
      state.cachedSegments = includeSeconds ? ['hour', 'minute', 'second'] : ['hour', 'minute'];
    }
    const activeSegment = state.cachedSegments.includes(state.activeSegment)
      ? state.activeSegment
      : 'hour';
    return {
      hour: state.hour,
      minute: state.minute,
      second: state.second,
      value: formatTime(state.hour, state.minute, state.second, includeSeconds),
      activeSegment,
      segments: state.cachedSegments,
      disabled: Boolean(props.disabled),
    };
  };

  return createStoreMachine<
    TimeFieldInternalState,
    TimeFieldEvent,
    TimeFieldProps,
    TimeFieldSnapshot
  >({
    initialProps,
    initialState: {
      hour: parsed.hour,
      minute: parsed.minute,
      second: parsed.second,
      activeSegment: 'hour',
      pendingDigit: false,
      cachedKey: '',
      cachedSegments: [],
    },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled) return state;
      const includeSeconds = Boolean(props.includeSeconds);
      const segments: TimeSegment[] = includeSeconds
        ? ['hour', 'minute', 'second']
        : ['hour', 'minute'];
      const dir: TextDirection = props.direction ?? 'ltr';

      const emitIfChanged = (nextH: number, nextM: number, nextS: number) => {
        const formatted = formatTime(nextH, nextM, nextS, includeSeconds);
        const prevFormatted = formatTime(state.hour, state.minute, state.second, includeSeconds);
        if (formatted !== prevFormatted) {
          effects.defer(() => props.onValueChange?.(formatted));
        }
      };

      const effectiveActive: TimeSegment = segments.includes(state.activeSegment)
        ? state.activeSegment
        : 'hour';

      if (event.type === 'FOCUS_SEGMENT') {
        if (!segments.includes(event.segment)) return state;
        return { ...state, activeSegment: event.segment, pendingDigit: false };
      }

      if (event.type === 'SET_VALUE') {
        const p = parseTimeString(event.value);
        if (!p) return state;
        emitIfChanged(p.hour, p.minute, p.second);
        return { ...state, hour: p.hour, minute: p.minute, second: p.second, pendingDigit: false };
      }

      if (event.type === 'STEP') {
        const seg = event.segment && segments.includes(event.segment) ? event.segment : effectiveActive;
        const next = { ...state, activeSegment: seg, pendingDigit: false };
        if (seg === 'hour') next.hour = wrapRange(state.hour + event.delta, 23);
        else if (seg === 'minute') next.minute = wrapRange(state.minute + event.delta, 59);
        else next.second = wrapRange(state.second + event.delta, 59);
        emitIfChanged(next.hour, next.minute, next.second);
        return next;
      }

      if (event.type === 'SET_DIGIT') {
        if (!Number.isFinite(event.digit) || event.digit < 0 || event.digit > 9) return state;
        const seg = event.segment && segments.includes(event.segment) ? event.segment : effectiveActive;
        const max = maxForSegment(seg);
        const current = seg === 'hour' ? state.hour : seg === 'minute' ? state.minute : state.second;
        const digit = Math.floor(event.digit);
        const candidate = state.pendingDigit ? current * 10 + digit : digit;
        const clamped = candidate <= max ? candidate : digit;
        const next = {
          ...state,
          activeSegment: seg,
          pendingDigit: !state.pendingDigit && candidate <= max && clamped * 10 <= max,
        };
        if (seg === 'hour') next.hour = clamped;
        else if (seg === 'minute') next.minute = clamped;
        else next.second = clamped;
        emitIfChanged(next.hour, next.minute, next.second);
        return next;
      }

      if (event.type === 'KEY') {
        const idx = Math.max(0, segments.indexOf(effectiveActive));
        if (event.key === 'ArrowRight') {
          const nextIdx = Math.max(0, Math.min(segments.length - 1, idx + (dir === 'rtl' ? -1 : 1)));
          return { ...state, activeSegment: segments[nextIdx]!, pendingDigit: false };
        }
        if (event.key === 'ArrowLeft') {
          const nextIdx = Math.max(0, Math.min(segments.length - 1, idx + (dir === 'rtl' ? 1 : -1)));
          return { ...state, activeSegment: segments[nextIdx]!, pendingDigit: false };
        }
        if (event.key === 'Home') {
          return { ...state, activeSegment: segments[0]!, pendingDigit: false };
        }
        if (event.key === 'End') {
          return { ...state, activeSegment: segments[segments.length - 1]!, pendingDigit: false };
        }
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          const delta: -1 | 1 = event.key === 'ArrowUp' ? 1 : -1;
          const next = { ...state, activeSegment: effectiveActive, pendingDigit: false };
          if (effectiveActive === 'hour') next.hour = wrapRange(state.hour + delta, 23);
          else if (effectiveActive === 'minute') next.minute = wrapRange(state.minute + delta, 59);
          else next.second = wrapRange(state.second + delta, 59);
          emitIfChanged(next.hour, next.minute, next.second);
          return next;
        }
        if (/^\d$/.test(event.key)) {
          const digit = Number(event.key);
          const seg = effectiveActive;
          const max = maxForSegment(seg);
          const current = seg === 'hour' ? state.hour : seg === 'minute' ? state.minute : state.second;
          const candidate = state.pendingDigit ? current * 10 + digit : digit;
          const clamped = candidate <= max ? candidate : digit;
          const next = {
            ...state,
            activeSegment: seg,
            pendingDigit: !state.pendingDigit && candidate <= max && clamped * 10 <= max,
          };
          if (seg === 'hour') next.hour = clamped;
          else if (seg === 'minute') next.minute = clamped;
          else next.second = clamped;
          emitIfChanged(next.hour, next.minute, next.second);
          return next;
        }
      }

      return state;
    },
  });
}
