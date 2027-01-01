'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

const subscribeNever = () => () => {};

/** `false` on the server and during hydration, `true` on every client render after that. */
export function useHydrated(): boolean {
  return React.useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
}

const OUT_OF_FLOW: React.CSSProperties = { position: 'absolute', top: 0, insetInlineStart: 0 };

export interface PortalProps {
  children: React.ReactNode;
  exemptFromInert?: boolean;
  /** Optional attributes applied to the portal container element. Without them, none are added. */
  attributes?: Record<string, string | undefined>;
}

/** Renders into `document.body`. The caller supplies any attributes for the container element. */
export function Portal({
  children,
  exemptFromInert,
  attributes,
}: PortalProps): React.ReactPortal | null {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return createPortal(
    <div
      {...attributes}
      data-mk-overlay-exempt={exemptFromInert ? '' : undefined}
      style={OUT_OF_FLOW}
    >
      {children}
    </div>,
    document.body
  );
}
