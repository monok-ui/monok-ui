'use client';

import React, { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  createPinInputMachine,
  createSliderMachine,
  createToastQueueMachine,
  shouldDismissSwipe,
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
  isImeComposing,
  toReactProps,
} from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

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
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ id: string; y: number; t: number } | null>(null);
  const parts = connectToastViewport(snapshot, send);

  // Sonner-grade pause when browser tab becomes hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      send({ type: 'SET_VISIBILITY_PAUSED', value: document.hidden });
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [send]);

  // Sonner-grade Alt+T shortcut focuses & expands toast stack
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isImeComposing(e)) return;
      if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        send({ type: 'SET_EXPANDED', value: true });
        viewportRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [send]);

  if (snapshot.items.length === 0) return null;

  return (
    <div
      ref={viewportRef}
      tabIndex={-1}
      {...toReactProps(parts.viewport)}
      data-expanded={snapshot.expanded ? 'true' : 'false'}
      className={className}
    >
      {snapshot.items.map((item, idx) => {
        const stackStyle = {
          '--mk-toast-index': String(idx),
          '--mk-toast-offset': `${idx * -12}px`,
          '--mk-toast-scale': String(Math.max(0.86, 1 - idx * 0.045)),
        } as CSSProperties;

        return (
          <div
            key={item.id}
            {...toReactProps(parts.getToastProps(item.id, item.tone))}
            data-index={idx}
            style={stackStyle}
            onPointerDown={(e) => {
              swipeStartRef.current = { id: item.id, y: e.clientY, t: Date.now() };
            }}
            onPointerUp={(e) => {
              const start = swipeStartRef.current;
              swipeStartRef.current = null;
              if (!start || start.id !== item.id) return;
              const dy = e.clientY - start.y;
              const dt = Math.max(1, Date.now() - start.t);
              if (dy > 0 && shouldDismissSwipe(dy, dy / dt)) {
                send({ type: 'DISMISS', id: item.id });
              }
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <strong style={{ fontSize: 13 }}>{item.title}</strong>
              {item.description ? (
                <span style={{ fontSize: 12, opacity: 0.78 }}>{item.description}</span>
              ) : null}
            </div>
            <button {...toReactProps(parts.getDismissProps(item.id))}>{closeLabel}</button>
          </div>
        );
      })}
    </div>
  );
}

export function useToastQueue(props: CoreToastQueueProps = {}) {
  return useMachine(createToastQueueMachine, props);
}
