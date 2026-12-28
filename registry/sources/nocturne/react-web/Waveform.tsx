'use client';

import * as React from 'react';
import { formatTime } from './format-time';
import './nocturne.css';
import './waveform.css';

export interface WaveformProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'onChange' | 'children'
  > {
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
}

const keySteps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 };

const clamp = (value: number, max: number) => (Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0);

/** A seek bar drawn as the sound itself. */
export const Waveform = React.forwardRef<HTMLInputElement, WaveformProps>(function Waveform(
  {
    peaks,
    value,
    duration,
    onSeek,
    step = 5,
    formatValueText = (position, length) => `${formatTime(position)} of ${formatTime(length)}`,
    disabled,
    className,
    style,
    onKeyDown,
    onBlur,
    'aria-label': label = 'Seek',
    ...rest
  },
  ref
) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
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
      dir="ltr"
      className={['mk-waveform', className].filter(Boolean).join(' ')}
      data-disabled={blocked ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
      style={{ '--mk-waveform-played': `${length ? (position / length) * 100 : 0}%`, ...style } as React.CSSProperties}
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (blocked || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setPressed(true);
        inputRef.current?.focus({ preventScroll: true });
        seek(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event);
      }}
    >
      {drawing('rest')}
      {drawing('played')}
      <input
        {...rest}
        ref={inputRef}
        className="mk-waveform__input"
        type="range"
        min={0}
        max={length}
        step="any"
        value={position}
        disabled={blocked}
        aria-label={label}
        aria-valuetext={formatValueText(position, length)}
        onBlur={(event) => {
          setPressed(false);
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          setPressed(false);
          onKeyDown?.(event);
          const steps = keySteps[event.key];
          if (steps === undefined || event.defaultPrevented) return;
          event.preventDefault();
          onSeek?.(clamp(position + steps * step, length));
        }}
        onChange={(event) => onSeek?.(clamp(Number(event.target.value), length))}
      />
    </div>
  );
});
