'use client';

import React, { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  clampSplitRatio,
  computeVirtualWindow,
  stepSplitRatio,
  strokesToSvgPaths,
  type SignatureStroke,
} from '@monok-ui/core';

export function VirtualList<TItem>({
  items,
  itemHeight,
  height,
  overscan = 3,
  renderItem,
  getKey,
  className,
}: {
  items: TItem[];
  itemHeight: number;
  height: number;
  overscan?: number;
  renderItem: (item: TItem, index: number) => ReactNode;
  getKey?: (item: TItem, index: number) => string | number;
  className?: string;
}) {
  const [scrollTop, setScrollTop] = useState(0);
  const win = useMemo(
    () =>
      computeVirtualWindow({
        totalCount: items.length,
        itemHeight,
        viewportHeight: height,
        scrollTop,
        overscan,
      }),
    [items.length, itemHeight, height, scrollTop, overscan]
  );

  const visible = items.slice(win.startIndex, win.endIndex);

  return (
    <div
      data-scope="virtual-list"
      data-part="viewport"
      className={className}
      style={{ height, overflowY: 'auto', position: 'relative' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: win.totalHeight, position: 'relative' }}>
        <div
          data-scope="virtual-list"
          data-part="content"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: `translateY(${win.offsetTop}px)` }}
        >
          {visible.map((item, offset) => {
            const idx = win.startIndex + offset;
            return (
              <div key={getKey ? getKey(item, idx) : idx} style={{ height: itemHeight }}>
                {renderItem(item, idx)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SplitPane({
  primary,
  secondary,
  defaultRatio = 0.4,
  minRatio = 0.2,
  maxRatio = 0.8,
  orientation = 'horizontal',
  className,
}: {
  primary: ReactNode;
  secondary: ReactNode;
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [ratio, setRatio] = useState(() => clampSplitRatio(defaultRatio, { minRatio, maxRatio }));
  const isHorizontal = orientation === 'horizontal';

  return (
    <div
      ref={rootRef}
      data-scope="splitter"
      data-part="root"
      data-orientation={orientation}
      className={className}
      style={{
        display: 'flex',
        flexDirection: isHorizontal ? 'row' : 'column',
        width: '100%',
        height: '100%',
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current || !rootRef.current) return;
        const rect = rootRef.current.getBoundingClientRect();
        const raw = isHorizontal
          ? (e.clientX - rect.left) / Math.max(1, rect.width)
          : (e.clientY - rect.top) / Math.max(1, rect.height);
        setRatio(clampSplitRatio(raw, { minRatio, maxRatio }));
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
    >
      <div style={{ flex: `0 0 ${ratio * 100}%`, minWidth: 0, minHeight: 0 }}>{primary}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={orientation}
        aria-valuemin={Math.round(minRatio * 100)}
        aria-valuemax={Math.round(maxRatio * 100)}
        aria-valuenow={Math.round(ratio * 100)}
        data-scope="splitter"
        data-part="handle"
        style={{
          flex: isHorizontal ? '0 0 8px' : '0 0 8px',
          cursor: isHorizontal ? 'col-resize' : 'row-resize',
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onPointerDown={() => {
          draggingRef.current = true;
        }}
        onKeyDown={(e) => {
          if (e.key === (isHorizontal ? 'ArrowRight' : 'ArrowDown')) {
            e.preventDefault();
            setRatio((r) => stepSplitRatio(r, 0.05, { minRatio, maxRatio }));
          } else if (e.key === (isHorizontal ? 'ArrowLeft' : 'ArrowUp')) {
            e.preventDefault();
            setRatio((r) => stepSplitRatio(r, -0.05, { minRatio, maxRatio }));
          }
        }}
      />
      <div style={{ flex: '1 1 0', minWidth: 0, minHeight: 0 }}>{secondary}</div>
    </div>
  );
}

export function SignaturePad({
  width = 320,
  height = 140,
  strokeColor = '#111318',
  strokeWidth = 2.5,
  onChange,
  className,
}: {
  width?: number;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
  onChange?: (paths: string[]) => void;
  className?: string;
}) {
  const [strokes, setStrokes] = useState<SignatureStroke[]>([]);
  const activeRef = useRef<boolean>(false);
  const paths = useMemo(() => strokesToSvgPaths(strokes), [strokes]);

  const toLocal = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div data-scope="signature" data-part="root" className={className} style={{ display: 'inline-flex', flexDirection: 'column', gap: 6 }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Signature pad"
        data-scope="signature"
        data-part="surface"
        style={{
          borderRadius: 14,
          background: 'var(--mk-solid-surface, #FFFFFF)',
          boxShadow: 'inset 0 0 0 1px var(--mk-solid-hairline, rgba(17,19,24,0.12))',
          touchAction: 'none',
          cursor: 'crosshair',
        }}
        onPointerDown={(e) => {
          activeRef.current = true;
          const pt = toLocal(e);
          setStrokes((prev) => [...prev, [pt]]);
        }}
        onPointerMove={(e) => {
          if (!activeRef.current) return;
          const pt = toLocal(e);
          setStrokes((prev) => {
            if (prev.length === 0) return prev;
            const copy = prev.slice();
            const last = copy[copy.length - 1]!;
            copy[copy.length - 1] = [...last, pt];
            return copy;
          });
        }}
        onPointerUp={() => {
          if (!activeRef.current) return;
          activeRef.current = false;
          onChange?.(paths);
        }}
      >
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <button
        type="button"
        data-scope="button"
        data-part="root"
        data-variant="surface"
        data-size="sm"
        onClick={() => {
          setStrokes([]);
          onChange?.([]);
        }}
      >
        清除签名
      </button>
    </div>
  );
}
