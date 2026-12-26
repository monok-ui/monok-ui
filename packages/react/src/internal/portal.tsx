'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { MonokDesignContext } from '../provider.js';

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

/** Renders into `document.body` while keeping the Design Pack scope of the place it was opened from. */
export function Portal({
  children,
  exemptFromInert,
}: {
  children: React.ReactNode;
  exemptFromInert?: boolean;
}): React.ReactPortal | null {
  const hydrated = useHydrated();
  const provided = React.useContext(MonokDesignContext);
  if (!hydrated) return null;
  const inherits = !provided && document.body.closest('[data-mk-design]') !== null;
  const scope = inherits ? null : provided ?? { design: 'solid', preset: 'crisp', mode: 'light' };
  return createPortal(
    <div
      data-mk-portal=""
      data-mk-overlay-exempt={exemptFromInert ? '' : undefined}
      data-mk-design={scope?.design}
      data-mk-preset={scope?.preset}
      data-mk-mode={scope?.mode}
      style={OUT_OF_FLOW}
    >
      {children}
    </div>,
    document.body
  );
}
