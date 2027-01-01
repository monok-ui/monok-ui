'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useHydrated } from '@monok-ui/adapters/react';
import { useTheme } from './theme.js';

export { useHydrated };

const OUT_OF_FLOW: React.CSSProperties = { position: 'absolute', top: 0, insetInlineStart: 0 };

/** Renders into `document.body` with the style's prefix class and active theme attributes. */
export function Portal({
  children,
  exemptFromInert,
}: {
  children: React.ReactNode;
  exemptFromInert?: boolean;
}): React.ReactPortal | null {
  const hydrated = useHydrated();
  const theme = useTheme();
  if (!hydrated) return null;
  return createPortal(
    <div
      className="mk-glass"
      data-mode={theme.mode}
      data-preset={theme.preset}
      data-mk-portal=""
      data-mk-overlay-exempt={exemptFromInert ? '' : undefined}
      style={OUT_OF_FLOW}
    >
      {children}
    </div>,
    document.body
  );
}
