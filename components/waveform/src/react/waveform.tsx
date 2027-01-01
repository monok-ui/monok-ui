'use client';

import * as React from 'react';
import {
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
} from '../shared/audio.js';
import { DEFAULT_WAVEFORM_LABEL, defaultFormatWaveformValueText } from '../shared/labels.js';
import type { WaveformMode, WaveformTone } from '../shared/theme.js';

export type { WaveformMode, WaveformTone };

export interface WaveformProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'dir' | 'onChange'> {
  /** Bar heights from 0 to 1, in order. One bar for every 4 to 5 pixels looks right. */
  peaks: readonly number[];
  /** Position in seconds. */
  value: number;
  /** Length in seconds. While it is unknown the bar cannot be moved. */
  duration: number;
  /** Called with the new position in seconds, also while dragging. */
  onSeek?: (seconds: number) => void;
  /** Seconds per arrow key. Page Up and Page Down move six times as far. */
  step?: number;
  /** What screen readers say for the position. */
  formatValueText?: (value: number, duration: number) => string;
  /** Blocks seeking. */
  disabled?: boolean;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  mode?: WaveformMode;
  /** Preset color of the played bars. Defaults to `azure`. */
  tone?: WaveformTone;
}

/** Runs the handler of the app first, which can stop ours with `preventDefault`. */
const chain =
  <E extends React.SyntheticEvent>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) =>
  (event: E) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };

/**
 * A seek bar drawn as the sound itself. `ref` is the range input inside.
 */
export const Waveform = React.forwardRef<HTMLInputElement, WaveformProps>(function Waveform(
  {
    peaks,
    value,
    duration,
    onSeek,
    step = 5,
    formatValueText = defaultFormatWaveformValueText,
    disabled = false,
    mode,
    tone = 'azure',
    className,
    style,
    id,
    tabIndex,
    onBlur,
    onKeyDown,
    onMouseDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    'aria-label': label = DEFAULT_WAVEFORM_LABEL,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    ...rest
  },
  ref
) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const drag = React.useRef<{ pointerId: number; x: number; y: number; from: number; seeking: boolean } | null>(null);
  // Focus set by a press must not show the keyboard focus ring.
  const [pressed, setPressed] = React.useState(false);
  React.useImperativeHandle(ref, () => inputRef.current!, []);

  const length = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const position = clampMediaValue(value, length);
  const blocked = disabled || length === 0;
  const bars = React.useMemo(() => buildWaveformPath(peaks), [peaks]);
  const classes = className ? `mk-waveform ${className}` : 'mk-waveform';

  const seek = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current && !drag.current.seeking) {
      drag.current.seeking = true;
      setPressed(true);
      inputRef.current?.focus({ preventScroll: true });
    }
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width > 0) onSeek?.(clampMediaValue((event.clientX - box.left) / box.width, 1) * length);
  };

  const drawing = (kind: 'rest' | 'played') => (
    // monok-graphic: bars of the waveform
    <svg
      className="mk-waveform-bars"
      data-kind={kind}
      viewBox={`0 0 ${Math.max(peaks.length, 1)} 100`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={bars} vectorEffect="non-scaling-stroke" />
    </svg>
  );

  return (
    // Time runs from left to right in every language. The range input gives keyboard and screen reader
    // support. Presses are handled here, because iOS moves a range input only by its thumb.
    <div
      {...rest}
      dir="ltr"
      data-mode={mode}
      data-tone={tone}
      data-disabled={blocked ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
      className={classes}
      style={{ '--mk-waveform-played': `${length ? (position / length) * 100 : 0}%`, ...style } as React.CSSProperties}
      onMouseDown={chain(onMouseDown, (event) => event.preventDefault())}
      onPointerDown={chain(onPointerDown, (event) => {
        if (blocked || event.button !== 0 || !event.isPrimary) return;
        drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, from: position, seeking: false };
        // A finger may be about to scroll the page. The browser then sends `pointercancel`.
        if (event.pointerType === 'touch') return;
        event.currentTarget.setPointerCapture(event.pointerId);
        seek(event);
      })}
      onPointerMove={chain(onPointerMove, (event) => {
        const start = drag.current;
        if (start?.pointerId !== event.pointerId) return;
        // Without a pressed button, the release happened outside the window and was not reported.
        if (blocked || event.buttons === 0) {
          drag.current = null;
          return;
        }
        if (!start.seeking) {
          const sideways = Math.abs(event.clientX - start.x);
          const upOrDown = Math.abs(event.clientY - start.y);
          if (Math.max(sideways, upOrDown) < WAVEFORM_TOUCH_SLOP) return;
          // A slanted swipe that goes more up or down than sideways is meant for the page.
          if (upOrDown >= sideways) {
            drag.current = null;
            return;
          }
        }
        seek(event);
      })}
      onPointerUp={chain(onPointerUp, (event) => {
        if (drag.current?.pointerId !== event.pointerId) return;
        if (!blocked && !drag.current.seeking) seek(event);
        drag.current = null;
      })}
      onPointerCancel={chain(onPointerCancel, (event) => {
        const start = drag.current;
        if (start?.pointerId !== event.pointerId) return;
        drag.current = null;
        // The browser took the gesture over, for example to scroll. Go back to where it started.
        if (start.seeking && !blocked) onSeek?.(clampMediaValue(start.from, length));
      })}
      onBlur={chain(onBlur, () => setPressed(false))}
      onKeyDown={chain(onKeyDown, (event) => {
        setPressed(false);
        const steps = WAVEFORM_KEY_STEPS[event.key];
        if (steps === undefined || blocked) return;
        event.preventDefault();
        onSeek?.(clampMediaValue(position + steps * step, length));
      })}
    >
      {drawing('rest')}
      {drawing('played')}
      <input
        ref={inputRef}
        className="mk-waveform-input"
        type="range"
        id={id}
        tabIndex={tabIndex}
        min={0}
        max={length}
        step="any"
        value={position}
        disabled={blocked}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-valuetext={formatValueText(position, length)}
        onChange={(event) => onSeek?.(clampMediaValue(Number(event.target.value), length))}
      />
      <span className="mk-waveform-ring" aria-hidden="true" />
    </div>
  );
});
