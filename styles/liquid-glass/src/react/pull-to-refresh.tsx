'use client';

import * as React from 'react';
import type { PullRefreshSnapshot } from '@monok-ui/core';
import { createPullToRefreshControl } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';
import { Spinner } from './spinner.js';

export interface PullToRefreshProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Async callback invoked when a pull crosses the threshold or the refresh button is activated. */
  onRefresh: () => void | Promise<void>;
  /** Disables pulling and the keyboard refresh button. */
  disabled?: boolean;
  /** Scrollable content wrapped by the control. */
  children?: React.ReactNode;
}

export const PullToRefresh = React.forwardRef<HTMLDivElement, PullToRefreshProps>(
  function PullToRefresh({ onRefresh, disabled = false, children, className, style, ...rest }, ref) {
    const __mkTheme = useTheme();
  const { messages } = __mkTheme;
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const indicatorRef = React.useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(ref, rootRef);

    const latestRefresh = React.useRef(onRefresh);
    latestRefresh.current = onRefresh;

    const [snapshot, setSnapshot] = React.useState<PullRefreshSnapshot>({
      phase: 'idle',
      distancePx: 0,
      progress: 0,
      armed: false,
      refreshing: false,
    });

    const controlRef = React.useRef<ReturnType<typeof createPullToRefreshControl> | null>(null);
    if (!controlRef.current) {
      controlRef.current = createPullToRefreshControl({
        onRefresh: () => latestRefresh.current(),
        onSnapshot: (next) => setSnapshot(next),
      });
    }
    const control = controlRef.current;

    useIsomorphicLayoutEffect(() => {
      control.setDisabled(disabled);
      control.setElements({
        root: rootRef.current,
        content: contentRef.current,
        indicator: indicatorRef.current,
      });
    });

    React.useEffect(() => {
      control.activate();
      control.setDisabled(disabled);
      control.setElements({
        root: rootRef.current,
        content: contentRef.current,
        indicator: indicatorRef.current,
      });
      return () => control.destroy();
    }, [control]);

    const parts = control.connect(snapshot, { disabled });

    return (
      <div
        {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
        
        style={style}
        ref={mergedRef}
      >
        <button {...toPartProps(parts.refreshButton)}>{messages.refresh}</button>
        <div {...toPartProps(parts.announcement)}>
          {snapshot.refreshing ? messages.loading : ''}
        </div>
        <div {...toPartProps(parts.indicator)} ref={indicatorRef}>
          <Spinner label={messages.loading} />
        </div>
        <div {...toPartProps(parts.content)} ref={contentRef}>
          {children}
        </div>
      </div>
    );
  }
);
