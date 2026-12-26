'use client';

import * as React from 'react';
import {
  createScrollSpyMachine,
  type ScrollSpySection,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface ScrollSpyNavItem extends ScrollSpySection {
  readonly label: string;
}

export interface ScrollSpyNavProps {
  items: readonly ScrollSpyNavItem[];
  scrollTop?: number;
  offsetPx?: number;
  ariaLabel?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

/**
 * Zero-blur docs TOC navigation powered by `createScrollSpyMachine`.
 */
export function ScrollSpyNav({
  items,
  scrollTop = 0,
  offsetPx = 80,
  ariaLabel = 'On this page',
  onSelect,
  className,
}: ScrollSpyNavProps): React.ReactElement {
  const [snapshot, send] = useMachine(createScrollSpyMachine, {
    sections: items,
    offsetPx,
  });

  React.useEffect(() => {
    send({ type: 'SET_SECTIONS', sections: items });
  }, [items, send]);

  React.useEffect(() => {
    send({ type: 'SCROLL', scrollTop });
  }, [scrollTop, send]);

  return (
    <nav aria-label={ariaLabel} data-scope="scroll-spy" data-part="root" className={className}>
      {items.map((item) => {
        const active = snapshot.activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-part="link"
            aria-current={active ? 'location' : undefined}
            onClick={(event) => {
              event.preventDefault();
              send({ type: 'JUMP', id: item.id });
              onSelect?.(item.id);
            }}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

export interface KeyboardInsetSpacerProps {
  heightPx: number;
  animationDurationMs?: number;
  className?: string;
}

/**
 * Smooth soft-keyboard bottom spacer pairing with `MonokKeyboardService`.
 */
export function KeyboardInsetSpacer({
  heightPx,
  animationDurationMs = 250,
  className,
}: KeyboardInsetSpacerProps): React.ReactElement {
  const safeHeight = Number.isFinite(heightPx) && heightPx > 0 ? heightPx : 0;
  const safeDuration = Number.isFinite(animationDurationMs)
    ? Math.min(1000, Math.max(0, Math.round(animationDurationMs)))
    : 250;
  const style = {
    '--mk-keyboard-inset': `${safeHeight}px`,
    '--mk-keyboard-duration': `${safeDuration}ms`,
  } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      data-scope="keyboard-spacer"
      data-part="root"
      data-visible={safeHeight > 0 ? 'true' : 'false'}
      style={style}
      className={className}
    />
  );
}
