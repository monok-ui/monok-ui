'use client';

import React, { useId, type ReactNode } from 'react';
import {
  createPinInputMachine,
  createSliderMachine,
  createToastQueueMachine,
  type PinInputProps as CorePinInputProps,
  type SliderProps as CoreSliderProps,
  type ToastQueueProps as CoreToastQueueProps,
  type ToastQueueSnapshot,
  type ToastQueueEvent,
} from '@monok-ui/core';
import {
  connectPinInput,
  connectSlider,
  connectToastViewport,
  toReactProps,
} from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface SliderProps extends CoreSliderProps {
  label?: ReactNode;
  className?: string;
}

export function Slider({ label, className, ...coreProps }: SliderProps) {
  const labelId = useId();
  const [snapshot, send] = useMachine(createSliderMachine, coreProps);
  const parts = connectSlider(snapshot, send, label ? { labelId } : undefined);
  const pct = `${Math.round(snapshot.ratio * 10000) / 100}%`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label ? (
        <span id={labelId} style={{ fontSize: 12.5, fontWeight: 600 }}>
          {label}
        </span>
      ) : null}
      <div {...toReactProps(parts.root)} className={className}>
        <div {...toReactProps(parts.track)}>
          <div {...toReactProps(parts.range)} style={{ width: pct }} />
          <div {...toReactProps(parts.thumb)} style={{ left: pct }} />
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
            onChange={(event) => send({ type: 'SET_CHAR', index, char: event.target.value })}
          />
        );
      })}
    </div>
  );
}

export interface ToastViewportProps {
  snapshot: ToastQueueSnapshot;
  send: (event: ToastQueueEvent) => void;
  closeLabel?: ReactNode;
  className?: string;
}

export function ToastViewport({
  snapshot,
  send,
  closeLabel = '×',
  className,
}: ToastViewportProps) {
  const parts = connectToastViewport(snapshot, send);

  if (snapshot.items.length === 0) return null;

  return (
    <div {...toReactProps(parts.viewport)} className={className}>
      {snapshot.items.map((item) => (
        <div key={item.id} {...toReactProps(parts.getToastProps(item.id, item.tone))}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <strong style={{ fontSize: 13 }}>{item.title}</strong>
            {item.description ? (
              <span style={{ fontSize: 12, opacity: 0.78 }}>{item.description}</span>
            ) : null}
          </div>
          <button {...toReactProps(parts.getDismissProps(item.id))}>{closeLabel}</button>
        </div>
      ))}
    </div>
  );
}

export function useToastQueue(props: CoreToastQueueProps = {}) {
  return useMachine(createToastQueueMachine, props);
}
