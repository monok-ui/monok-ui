'use client';

import React, { useRef, useState, type ReactNode } from 'react';
import {
  clampBubblePoint,
  parseHexColor,
  pickReadableTextColor,
  snapBubbleToEdge,
  type BubbleMagneticAxis,
} from '@monok-ui/core';

export function ColorSwatch({
  color,
  size = 24,
  label,
  className,
}: {
  color: string;
  size?: number;
  label?: string;
  className?: string;
}) {
  const valid = parseHexColor(color) !== null;
  const fg = valid ? pickReadableTextColor(color) : undefined;
  return (
    <span
      role="img"
      aria-label={label ?? `Color ${color}`}
      data-scope="color-swatch"
      data-part="root"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: 8,
        backgroundColor: valid ? color : 'transparent',
        color: fg,
        boxShadow: 'inset 0 0 0 1px rgba(17,19,24,0.16)',
        fontSize: 10,
      }}
    />
  );
}

export function ColorField({
  value,
  defaultValue = '#0062D6',
  label,
  onValueChange,
  className,
}: {
  value?: string;
  defaultValue?: string;
  label?: ReactNode;
  onValueChange?: (hex: string) => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const isValid = parseHexColor(current) !== null;

  return (
    <div data-scope="color-field" data-part="root" className={className} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label ? <label style={{ fontSize: 12.5, fontWeight: 600 }}>{label}</label> : null}
      <div data-scope="input" data-part="field" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <ColorSwatch color={isValid ? current : '#FFFFFF'} size={20} />
        <input
          type="text"
          value={current}
          aria-invalid={!isValid ? true : undefined}
          data-scope="input"
          data-part="control"
          placeholder="#0062D6"
          style={{ fontFamily: 'ui-monospace, monospace' }}
          onChange={(e) => {
            const next = e.target.value;
            if (value === undefined) setInternal(next);
            if (parseHexColor(next) !== null) onValueChange?.(next.toUpperCase());
          }}
        />
      </div>
    </div>
  );
}

export function FloatingBubble({
  initialX = 16,
  initialY = 16,
  size = 48,
  magnetic = 'x',
  containerWidth = 360,
  containerHeight = 640,
  gap = 16,
  ariaLabel = 'Floating action bubble',
  onClick,
  children,
}: {
  initialX?: number;
  initialY?: number;
  size?: number;
  magnetic?: BubbleMagneticAxis;
  containerWidth?: number;
  containerHeight?: number;
  gap?: number;
  ariaLabel?: string;
  onClick?: () => void;
  children?: ReactNode;
}) {
  const bounds = { width: containerWidth, height: containerHeight, bubbleSize: size, gap };
  const [pos, setPos] = useState(() => clampBubblePoint({ x: initialX, y: initialY }, bounds));
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      data-scope="floating-bubble"
      data-part="root"
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: size,
        height: size,
        borderRadius: 9999,
        border: 0,
        cursor: 'grab',
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transition: dragRef.current ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        background: 'var(--mk-solid-ink-bottom, #111318)',
        color: 'var(--mk-solid-ink-foreground, #FFFFFF)',
        boxShadow: '0 14px 28px -8px rgba(15, 23, 42, 0.36)',
        zIndex: 50,
      }}
      onPointerDown={(e) => {
        dragRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          originX: pos.x,
          originY: pos.y,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d) return;
        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;
        if (Math.hypot(dx, dy) > 4) d.moved = true;
        setPos(clampBubblePoint({ x: d.originX + dx, y: d.originY + dy }, bounds));
      }}
      onPointerUp={(e) => {
        const d = dragRef.current;
        dragRef.current = null;
        if (!d) return;
        if (!d.moved) {
          onClick?.();
          return;
        }
        const snapped = snapBubbleToEdge(
          { x: d.originX + (e.clientX - d.startX), y: d.originY + (e.clientY - d.startY) },
          bounds,
          magnetic
        );
        setPos(snapped);
      }}
    >
      {children}
    </button>
  );
}

export function ScrollArea({
  maxHeight = 280,
  className,
  children,
}: {
  maxHeight?: number | string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-scope="scroll-area"
      data-part="root"
      className={className}
      style={{
        maxHeight,
        overflow: 'auto',
        scrollbarWidth: 'thin',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {children}
    </div>
  );
}

export function Statistic({
  label,
  value,
  delta,
  trend,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  delta?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  className?: string;
}) {
  return (
    <div
      data-scope="stat"
      data-part="root"
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
    >
      <span style={{ fontSize: 12, fontWeight: 500, opacity: 0.68 }}>{label}</span>
      <strong style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 }}>
        {value}
      </strong>
      {delta ? (
        <span
          data-trend={trend ?? 'flat'}
          style={{
            fontSize: 12,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            opacity: trend === 'flat' ? 0.65 : 0.9,
          }}
        >
          {trend === 'up' ? '↑ ' : trend === 'down' ? '↓ ' : ''}
          {delta}
        </span>
      ) : null}
    </div>
  );
}
