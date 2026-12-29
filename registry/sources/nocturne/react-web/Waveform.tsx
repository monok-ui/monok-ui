'use client';

import * as React from 'react';
import { formatTime } from './format-time';
import './nocturne.css';
import './waveform.css';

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
}

const keySteps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 };
/** How far a finger moves before its direction counts: sideways seeks, up or down scrolls the page. */
const touchSlop = 6;

const clamp = (value: number, max: number) => (Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0);

/** Runs the handler of the app first, which can stop ours with `preventDefault`. */
const chain =
  <E extends React.SyntheticEvent>(theirs: ((event: E) => void) | undefined, ours: (event: E) => void) =>
  (event: E) => {
    theirs?.(event);
    if (!event.defaultPrevented) ours(event);
  };

/**
 * A seek bar drawn as the sound itself. `ref` is the range input inside. It has no background of its own:
 * its colors are for a dark one, or for a light one inside `data-mk-design="nocturne" data-mk-mode="light"`.
 */
export const Waveform = React.forwardRef<HTMLInputElement, WaveformProps>(function Waveform(
  {
    peaks,
    value,
    duration,
    onSeek,
    step = 5,
    formatValueText = (position, length) => `${formatTime(position)} of ${formatTime(length)}`,
    disabled = false,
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
    'aria-label': label = 'Seek',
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
  const position = clamp(value, length);
  const blocked = disabled || length === 0;
  const bars = React.useMemo(
    () =>
      peaks
        .map((peak, index) => {
          const half = Math.max(clamp(peak, 1), 0.05) * 47;
          return `M${index + 0.5} ${(50 - half).toFixed(1)}V${(50 + half).toFixed(1)}`;
        })
        .join(''),
    [peaks]
  );

  const seek = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current && !drag.current.seeking) {
      drag.current.seeking = true;
      setPressed(true);
      inputRef.current?.focus({ preventScroll: true });
    }
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width > 0) onSeek?.(clamp((event.clientX - box.left) / box.width, 1) * length);
  };
  const drawing = (part: string) => (
    <svg className={`mk-waveform__bars mk-waveform__bars--${part}`} viewBox={`0 0 ${Math.max(peaks.length, 1)} 100`} preserveAspectRatio="none" aria-hidden="true">
      <path d={bars} vectorEffect="non-scaling-stroke" />
    </svg>
  );

  return (
    // Time runs from left to right in every language. The range input gives keyboard and screen reader
    // support. Presses are handled here, because iOS moves a range input only by its thumb.
    <div
      {...rest}
      dir="ltr"
      className={['mk-waveform', className].filter(Boolean).join(' ')}
      data-disabled={blocked ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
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
          if (Math.max(sideways, upOrDown) < touchSlop) return;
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
        if (start.seeking && !blocked) onSeek?.(clamp(start.from, length));
      })}
      onBlur={chain(onBlur, () => setPressed(false))}
      onKeyDown={chain(onKeyDown, (event) => {
        setPressed(false);
        const steps = keySteps[event.key];
        if (steps === undefined || blocked) return;
        event.preventDefault();
        onSeek?.(clamp(position + steps * step, length));
      })}
    >
      {drawing('rest')}
      {drawing('played')}
      <input
        ref={inputRef}
        className="mk-waveform__input"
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
        onChange={(event) => onSeek?.(clamp(Number(event.target.value), length))}
      />
      <span className="mk-waveform__ring" aria-hidden="true" />
    </div>
  );
});
