'use client';

import * as React from 'react';
import { createAsyncActionMachine } from '@monok-ui/core';
import { connectActionButton, reportUnhandledError } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onError'> {
  /** Visual weight. Use one `primary` per view, and `danger` only for what cannot be undone. */
  variant?: SolidButtonVariant;
  /** Control height: 30, 36 or 44 pixels. */
  size?: SolidButtonSize;
  /** Runs on click. Return a promise and the button shows a spinner until it settles. */
  onPress?: () => void | Promise<void>;
  /** Shows the spinner and blocks clicks. Overrides the state tracked from `onPress`. */
  loading?: boolean;
  /** Alias of `loading`. */
  pending?: boolean;
  /** Replaces the label while loading. By default the label's width is kept. */
  loadingLabel?: React.ReactNode;
  /** Shown briefly after the `onPress` promise resolves. */
  doneLabel?: React.ReactNode;
  /** How long `doneLabel` stays visible, in milliseconds. */
  doneDurationMs?: number;
  /** Called after the `onPress` promise resolves. */
  onComplete?: (opSeq: number) => void;
  /** Called when `onPress` throws or rejects. Without it the error is reported globally. */
  onError?: (error: unknown, opSeq: number) => void;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    type = 'button',
    disabled,
    onPress,
    onClick,
    loading,
    pending,
    loadingLabel,
    doneLabel,
    doneDurationMs = 1400,
    onComplete,
    onError,
    children,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const [snapshot, send] = useMachine(createAsyncActionMachine, {
    disabled,
    pending: pending ?? loading,
    onAction: onPress,
    onComplete,
    onError: onError ?? reportUnhandledError,
  });
  const hasDoneLabel = isShown(doneLabel);
  const parts = connectActionButton(snapshot, send, {
    type,
    hasDoneLabel,
    hasLoadingLabel: isShown(loadingLabel),
  });

  React.useEffect(() => {
    if (snapshot.status !== 'completed') return;
    send({
      type: 'SCHEDULE_RESET',
      afterMs: hasDoneLabel ? doneDurationMs : 0,
      opSeq: snapshot.activeOpSeq,
    });
  }, [snapshot.status, snapshot.activeOpSeq, hasDoneLabel, doneDurationMs, send]);

  return (
    <button
      {...mergePartProps(
        { ...toPartProps(parts.root, __mkTheme), 'data-variant': variant, 'data-size': size },
        rest
      )}
      ref={ref}
      onClick={(event) => {
        if (!snapshot.interactive) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        send({ type: 'TRIGGER' });
      }}
    >
      {snapshot.pending ? <span {...toPartProps(parts.spinner)} /> : null}
      <span {...toPartProps(parts.label)}>
        {{ default: children, loading: loadingLabel, done: doneLabel }[parts.content]}
      </span>
    </button>
  );
});
