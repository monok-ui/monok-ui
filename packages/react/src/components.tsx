'use client';

import React from 'react';
import { createButtonBehavior, type ButtonBehaviorProps } from '@monok-ui/core';
import { connectButtonBehavior, toReactProps } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';

export * from './provider.js';
export * from './button.js';
export * from './switch.js';
export * from './dialog.js';
export * from './tabs.js';

export interface EditorialButtonProps extends ButtonBehaviorProps {
  children?: string;
  className?: string;
}

/**
 * Second Design Pack sample implementation (`Editorial`):
 * Shares `@monok/button@1` (`createButtonBehavior`) while owning a completely different
 * two-layer clipped roll-up DOM structure.
 */
export function EditorialButton({ children, className, ...behaviorProps }: EditorialButtonProps) {
  const [snapshot, send] = useMachine(createButtonBehavior, behaviorProps);
  const parts = connectButtonBehavior(snapshot, send);
  const rootProps = toReactProps(parts.root);

  return (
    <button {...rootProps} className={className}>
      <span data-scope="button" data-part="rollup-track">
        <span data-part="rollup-line">{children}</span>
        <span data-part="rollup-line" aria-hidden="true">
          {children}
        </span>
      </span>
      <span data-part="arrow" aria-hidden="true">
        ↗
      </span>
    </button>
  );
}
