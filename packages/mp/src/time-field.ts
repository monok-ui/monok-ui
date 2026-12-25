export type MpTimeSegment = 'hour' | 'minute' | 'second';
export type MpTimeDirection = 'ltr' | 'rtl';

export interface MpTimeFieldOptions {
  defaultValue?: string;
  includeSeconds?: boolean;
  direction?: MpTimeDirection;
  disabled?: boolean;
  onChange?: (value: string, snapshot: MpTimeFieldSnapshot) => void;
}

export interface MpTimeFieldSnapshot {
  hour: number;
  minute: number;
  second: number;
  value: string;
  activeSegment: MpTimeSegment;
  segments: MpTimeSegment[];
  includeSeconds: boolean;
  direction: MpTimeDirection;
  disabled: boolean;
}

export interface MpTimeFieldModel {
  getSnapshot(): MpTimeFieldSnapshot;
  subscribe(listener: (snapshot: MpTimeFieldSnapshot) => void): () => void;
  focusSegment(segment: MpTimeSegment): boolean;
  step(delta: -1 | 1, segment?: MpTimeSegment): boolean;
  setDigit(digit: number, segment?: MpTimeSegment): boolean;
  handleKey(key: string): boolean;
  setValue(raw: string): boolean;
  setIncludeSeconds(includeSeconds: boolean): boolean;
  setDirection(direction: MpTimeDirection): boolean;
  setDisabled(disabled: boolean): boolean;
}

interface ParsedTime {
  hour: number;
  minute: number;
  second: number;
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

function wrapRange(value: number, maxInclusive: number): number {
  const span = maxInclusive + 1;
  return ((value % span) + span) % span;
}

function maxForSegment(segment: MpTimeSegment): number {
  return segment === 'hour' ? 23 : 59;
}

function formatTime(hour: number, minute: number, second: number, includeSeconds: boolean): string {
  return includeSeconds
    ? `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`
    : `${pad2(hour)}:${pad2(minute)}`;
}

function parseTimeStrict(raw?: string): ParsedTime | null {
  if (typeof raw !== 'string') return null;
  const match = raw.trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] !== undefined ? Number(match[3]) : 0;
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || !Number.isInteger(second)) {
    return null;
  }
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    return null;
  }
  return { hour, minute, second };
}

/**
 * Pure zero-DOM ES2022 segmented TimeField state model safe for uni-app and
 * WeChat Mini-Program runtimes. Supports ArrowUp/ArrowDown wrap-around,
 * RTL-mirrored ArrowLeft/ArrowRight navigation, Home/End jumps, two-digit
 * entry, strict malformed-string ignore, and `includeSeconds` clamping of
 * the hidden `second` segment back to `hour`.
 */
export function createMpTimeFieldModel(options: MpTimeFieldOptions = {}): MpTimeFieldModel {
  const initial = parseTimeStrict(options.defaultValue) ?? { hour: 9, minute: 0, second: 0 };

  let hour = initial.hour;
  let minute = initial.minute;
  let second = initial.second;
  let includeSeconds = Boolean(options.includeSeconds);
  let direction: MpTimeDirection = options.direction === 'rtl' ? 'rtl' : 'ltr';
  let disabled = Boolean(options.disabled);
  let activeSegment: MpTimeSegment = 'hour';
  let pendingDigit = false;
  const listeners = new Set<(snapshot: MpTimeFieldSnapshot) => void>();

  const getSegments = (): MpTimeSegment[] =>
    includeSeconds ? ['hour', 'minute', 'second'] : ['hour', 'minute'];

  const clampActiveSegment = (): void => {
    const segments = getSegments();
    if (!segments.includes(activeSegment)) {
      activeSegment = 'hour';
      pendingDigit = false;
    }
  };

  const getSnapshot = (): MpTimeFieldSnapshot => {
    clampActiveSegment();
    const segments = getSegments();
    return {
      hour,
      minute,
      second,
      value: formatTime(hour, minute, second, includeSeconds),
      activeSegment,
      segments,
      includeSeconds,
      direction,
      disabled,
    };
  };

  const emit = (valueChanged: boolean): void => {
    const snapshot = getSnapshot();
    if (valueChanged) {
      options.onChange?.(snapshot.value, snapshot);
    }
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const getSegmentValue = (segment: MpTimeSegment): number => {
    if (segment === 'hour') return hour;
    if (segment === 'minute') return minute;
    return second;
  };

  const setSegmentValue = (segment: MpTimeSegment, next: number): void => {
    if (segment === 'hour') hour = next;
    else if (segment === 'minute') minute = next;
    else second = next;
  };

  const focusSegment = (segment: MpTimeSegment): boolean => {
    if (disabled) return false;
    const segments = getSegments();
    if (!segments.includes(segment)) return false;
    if (activeSegment === segment && !pendingDigit) return false;
    activeSegment = segment;
    pendingDigit = false;
    emit(false);
    return true;
  };

  const step = (delta: -1 | 1, segment?: MpTimeSegment): boolean => {
    if (disabled) return false;
    const segments = getSegments();
    const target = segment && segments.includes(segment) ? segment : activeSegment;
    const prevValue = formatTime(hour, minute, second, includeSeconds);
    activeSegment = segments.includes(target) ? target : 'hour';
    pendingDigit = false;
    const max = maxForSegment(activeSegment);
    setSegmentValue(activeSegment, wrapRange(getSegmentValue(activeSegment) + delta, max));
    const nextValue = formatTime(hour, minute, second, includeSeconds);
    emit(nextValue !== prevValue);
    return true;
  };

  const setDigit = (digit: number, segment?: MpTimeSegment): boolean => {
    if (disabled) return false;
    if (!Number.isInteger(digit) || digit < 0 || digit > 9) return false;
    const segments = getSegments();
    const target = segment && segments.includes(segment) ? segment : activeSegment;
    const prevValue = formatTime(hour, minute, second, includeSeconds);
    activeSegment = segments.includes(target) ? target : 'hour';
    const max = maxForSegment(activeSegment);
    const current = getSegmentValue(activeSegment);
    const candidate = pendingDigit ? current * 10 + digit : digit;
    const nextSegVal = candidate <= max ? candidate : digit;
    pendingDigit = !pendingDigit && candidate <= max && nextSegVal * 10 <= max;
    setSegmentValue(activeSegment, nextSegVal);
    const nextValue = formatTime(hour, minute, second, includeSeconds);
    emit(nextValue !== prevValue);
    return true;
  };

  const handleKey = (key: string): boolean => {
    if (disabled) return false;
    clampActiveSegment();
    const segments = getSegments();
    const idx = Math.max(0, segments.indexOf(activeSegment));

    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      const stepDir =
        key === 'ArrowRight' ? (direction === 'rtl' ? -1 : 1) : direction === 'rtl' ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(segments.length - 1, idx + stepDir));
      const nextSeg = segments[nextIdx]!;
      const changed = nextSeg !== activeSegment || pendingDigit;
      activeSegment = nextSeg;
      pendingDigit = false;
      if (changed) emit(false);
      return true;
    }

    if (key === 'Home') {
      const nextSeg = segments[0]!;
      const changed = nextSeg !== activeSegment || pendingDigit;
      activeSegment = nextSeg;
      pendingDigit = false;
      if (changed) emit(false);
      return true;
    }

    if (key === 'End') {
      const nextSeg = segments[segments.length - 1]!;
      const changed = nextSeg !== activeSegment || pendingDigit;
      activeSegment = nextSeg;
      pendingDigit = false;
      if (changed) emit(false);
      return true;
    }

    if (key === 'ArrowUp') {
      return step(1);
    }

    if (key === 'ArrowDown') {
      return step(-1);
    }

    if (/^\d$/.test(key)) {
      return setDigit(Number(key));
    }

    return false;
  };

  const setValue = (raw: string): boolean => {
    const parsed = parseTimeStrict(raw);
    // Strictly ignore malformed or out-of-range strings without resetting to 09:00.
    if (!parsed) return false;
    const prevValue = formatTime(hour, minute, second, includeSeconds);
    hour = parsed.hour;
    minute = parsed.minute;
    second = parsed.second;
    pendingDigit = false;
    const nextValue = formatTime(hour, minute, second, includeSeconds);
    emit(nextValue !== prevValue);
    return true;
  };

  const setIncludeSeconds = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === includeSeconds) return false;
    const prevValue = formatTime(hour, minute, second, includeSeconds);
    includeSeconds = coerced;
    clampActiveSegment();
    const nextValue = formatTime(hour, minute, second, includeSeconds);
    emit(nextValue !== prevValue);
    return true;
  };

  const setDirection = (next: MpTimeDirection): boolean => {
    const normalized: MpTimeDirection = next === 'rtl' ? 'rtl' : 'ltr';
    if (normalized === direction) return false;
    direction = normalized;
    emit(false);
    return true;
  };

  const setDisabled = (next: boolean): boolean => {
    const coerced = Boolean(next);
    if (coerced === disabled) return false;
    disabled = coerced;
    emit(false);
    return true;
  };

  const subscribe = (listener: (snapshot: MpTimeFieldSnapshot) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    getSnapshot,
    subscribe,
    focusSegment,
    step,
    setDigit,
    handleKey,
    setValue,
    setIncludeSeconds,
    setDirection,
    setDisabled,
  };
}
