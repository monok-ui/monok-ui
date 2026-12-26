'use client';

import * as React from 'react';
import {
  createColorAreaMachine,
  createMarqueeMachine,
  type ColorAreaProps,
  type MarqueeProps,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export interface MarqueeComponentProps extends MarqueeProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Continuous zero-blur `Marquee` track honoring `pauseOnHover` and `reducedMotion`.
 */
export function Marquee({
  children,
  className,
  ...machineProps
}: MarqueeComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createMarqueeMachine, machineProps);

  return (
    <div
      data-scope="marquee"
      data-part="root"
      data-state={snapshot.isEffectivelyRunning ? 'running' : 'paused'}
      data-direction={snapshot.direction}
      data-reverse={snapshot.reverse ? 'true' : undefined}
      className={className}
      onMouseEnter={() => send({ type: 'HOVER_ENTER' })}
      onMouseLeave={() => send({ type: 'HOVER_LEAVE' })}
    >
      <div data-part="track">{children}</div>
      <button
        type="button"
        data-part="toggle"
        aria-pressed={snapshot.isPaused}
        onClick={() => send({ type: 'TOGGLE' })}
      >
        {snapshot.isPaused ? 'Play' : 'Pause'}
      </button>
    </div>
  );
}

export interface ColorAreaComponentProps extends ColorAreaProps {
  ariaLabel?: string;
  className?: string;
}

/**
 * Keyboard & RTL-aware 2D `ColorArea` surface with normalized `[0, 1]` thumb positioning.
 */
export function ColorArea({
  ariaLabel = 'Color area',
  className,
  ...machineProps
}: ColorAreaComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createColorAreaMachine, machineProps);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isImeComposing(event.nativeEvent)) return;
    const key = event.key;
    if (
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'Home' ||
      key === 'End'
    ) {
      event.preventDefault();
      send({ type: 'KEY', key, shiftKey: event.shiftKey });
    }
  };

  return (
    <div
      data-scope="color-area"
      data-part="root"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      dir={snapshot.dir}
      className={className}
    >
      <div
        role="slider"
        tabIndex={snapshot.disabled ? -1 : 0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(snapshot.x * 100)}
        aria-valuetext={`${Math.round(snapshot.x * 100)}%, ${Math.round(snapshot.y * 100)}%`}
        data-part="thumb"
        style={{
          insetInlineStart: `${snapshot.x * 100}%`,
          insetBlockEnd: `${snapshot.y * 100}%`,
        }}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}
