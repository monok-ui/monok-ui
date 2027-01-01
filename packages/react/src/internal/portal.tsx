'use client';

import * as React from 'react';
import { Portal as AdapterPortal, useHydrated } from '@monok-ui/adapters/react';
import { MonokDesignContext } from '../provider.js';

export { useHydrated };

/** Renders into `document.body` while keeping the Design Pack scope of the place it was opened from. */
export function Portal({
  children,
  exemptFromInert,
}: {
  children: React.ReactNode;
  exemptFromInert?: boolean;
}): React.ReactElement | null {
  const hydrated = useHydrated();
  const provided = React.useContext(MonokDesignContext);
  if (!hydrated) return null;
  const inherits = !provided && document.body.closest('[data-mk-design]') !== null;
  const scope = inherits ? null : provided ?? { design: 'solid', preset: 'crisp', mode: 'light' };
  return (
    <AdapterPortal
      exemptFromInert={exemptFromInert}
      attributes={{
        'data-mk-portal': '',
        'data-mk-design': scope?.design,
        'data-mk-preset': scope?.preset,
        'data-mk-mode': scope?.mode,
      }}
    >
      {children}
    </AdapterPortal>
  );
}
