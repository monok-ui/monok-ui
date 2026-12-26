'use client';

import React, { useId, useRef, type ReactNode } from 'react';
import {
  createPinInputMachine,
  createSliderMachine,
  type PinInputProps as CorePinInputProps,
  type SliderProps as CoreSliderProps,
} from '@monok-ui/core';
import {
  connectPinInput,
  connectSlider,
  isImeComposing,
  toReactProps,
} from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './toast.js';

export interface SliderProps extends CoreSliderProps {
  label?: ReactNode;
  className?: string;
}

export function Slider({ label, className, ...coreProps }: SliderProps) {
  const labelId = useId();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [snapshot, send] = useMachine(createSliderMachine, coreProps);
  const parts = connectSlider(snapshot, send, label ? { labelId } : undefined);
  const pct = `${Math.round(snapshot.ratio * 10000) / 100}%`;

  const updateFromClientX = (clientX: number, commit = false) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const value = snapshot.min + ratio * (snapshot.max - snapshot.min);
    send({ type: 'SET', value, commit });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label ? (
        <span id={labelId} style={{ fontSize: 12.5, fontWeight: 600 }}>
          {label}
        </span>
      ) : null}
      <div
        {...toReactProps(parts.root)}
        className={className}
        onPointerDown={(e) => {
          if (snapshot.disabled || snapshot.readOnly) return;
          send({ type: 'DRAG_START' });
          updateFromClientX(e.clientX, false);
        }}
        onPointerMove={(e) => {
          if (!snapshot.dragging) return;
          updateFromClientX(e.clientX, false);
        }}
        onPointerUp={(e) => {
          if (!snapshot.dragging) return;
          updateFromClientX(e.clientX, true);
          send({ type: 'DRAG_END' });
        }}
      >
        <div ref={trackRef} {...toReactProps(parts.track)}>
          <div {...toReactProps(parts.range)} style={{ width: pct }} />
          <div {...toReactProps(parts.thumb)} style={{ insetInlineStart: pct }} />
        </div>
      </div>
    </div>
  );
}

export interface PinInputProps extends CorePinInputProps {
  className?: string;
}

export function PinInput({ className, ...coreProps }: PinInputProps) {
  const [snapshot, send] = useMachine(createPinInputMachine, coreProps);
  const parts = connectPinInput(snapshot, send);

  return (
    <div {...toReactProps(parts.root)} className={className}>
      {snapshot.cells.map((_cell, index) => {
        const cellProps = toReactProps(parts.getCellProps(index));
        return (
          <input
            key={index}
            {...cellProps}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            inputMode={coreProps.numericOnly ? 'numeric' : undefined}
            onPaste={(event) => {
              const pasted = event.clipboardData?.getData('text') ?? '';
              if (!pasted) return;
              event.preventDefault();
              send({ type: 'PASTE', text: pasted, index });
            }}
            onChange={(event) => {
              if (isImeComposing(event as unknown as { nativeEvent?: { isComposing?: boolean } })) return;
              const val = event.target.value;
              if (val.length > 1) {
                send({ type: 'PASTE', text: val, index });
              } else {
                send({ type: 'SET_CHAR', index, char: val });
              }
            }}
          />
        );
      })}
    </div>
  );
}
