'use client';

import * as React from 'react';
import {
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
} from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, defaultFormatPlayerCardValueText } from '../shared/labels.js';

export interface WaveformPartProps {
  peaks: readonly number[];
  value: number;
  duration: number;
  onSeek: (seconds: number) => void;
  formatValueText?: (value: number, duration: number) => string;
  label?: string;
}

/** Embedded waveform seek bar owned by PlayerCard (no cross-work import). */
export function WaveformPart({
  peaks,
  value,
  duration,
  onSeek,
  formatValueText = defaultFormatPlayerCardValueText,
  label = DEFAULT_PLAYER_CARD_LABELS.seek,
}: WaveformPartProps): React.ReactElement {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const drag = React.useRef<{ pointerId: number; x: number; y: number; from: number; seeking: boolean } | null>(null);
  const [pressed, setPressed] = React.useState(false);

  const length = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const position = clampMediaValue(value, length);
  const blocked = length === 0;
  const bars = React.useMemo(() => buildWaveformPath(peaks), [peaks]);

  const seek = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current && !drag.current.seeking) {
      drag.current.seeking = true;
      setPressed(true);
      inputRef.current?.focus({ preventScroll: true });
    }
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width > 0) onSeek(clampMediaValue((event.clientX - box.left) / box.width, 1) * length);
  };

  const drawing = (kind: 'rest' | 'played') => (
    // monok-graphic: bars of the embedded waveform
    <svg
      className="mk-player-card-waveform-bars"
      data-kind={kind}
      viewBox={`0 0 ${Math.max(peaks.length, 1)} 100`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={bars} vectorEffect="non-scaling-stroke" />
    </svg>
  );

  return (
    <div
      dir="ltr"
      className="mk-player-card-waveform"
      data-disabled={blocked ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
      style={{ '--mk-player-card-waveform-played': `${length ? (position / length) * 100 : 0}%` } as React.CSSProperties}
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (blocked || event.button !== 0 || !event.isPrimary) return;
        drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, from: position, seeking: false };
        if (event.pointerType === 'touch') return;
        event.currentTarget.setPointerCapture(event.pointerId);
        seek(event);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (start?.pointerId !== event.pointerId) return;
        if (blocked || event.buttons === 0) {
          drag.current = null;
          return;
        }
        if (!start.seeking) {
          const sideways = Math.abs(event.clientX - start.x);
          const upOrDown = Math.abs(event.clientY - start.y);
          if (Math.max(sideways, upOrDown) < WAVEFORM_TOUCH_SLOP) return;
          if (upOrDown >= sideways) {
            drag.current = null;
            return;
          }
        }
        seek(event);
      }}
      onPointerUp={(event) => {
        if (drag.current?.pointerId !== event.pointerId) return;
        if (!blocked && !drag.current.seeking) seek(event);
        drag.current = null;
      }}
      onPointerCancel={(event) => {
        const start = drag.current;
        if (start?.pointerId !== event.pointerId) return;
        drag.current = null;
        if (start.seeking && !blocked) onSeek(clampMediaValue(start.from, length));
      }}
      onBlur={() => setPressed(false)}
      onKeyDown={(event) => {
        setPressed(false);
        const steps = WAVEFORM_KEY_STEPS[event.key];
        if (steps === undefined || blocked) return;
        event.preventDefault();
        onSeek(clampMediaValue(position + steps * 5, length));
      }}
    >
      {drawing('rest')}
      {drawing('played')}
      <input
        ref={inputRef}
        className="mk-player-card-waveform-input"
        type="range"
        min={0}
        max={length}
        step="any"
        value={position}
        disabled={blocked}
        aria-label={label}
        aria-valuetext={formatValueText(position, length)}
        onChange={(event) => onSeek(clampMediaValue(Number(event.target.value), length))}
      />
      <span className="mk-player-card-waveform-ring" aria-hidden="true" />
    </div>
  );
}
