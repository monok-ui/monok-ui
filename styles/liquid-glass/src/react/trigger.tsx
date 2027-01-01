'use client';

import * as React from 'react';
import { TriggerSlot as AdapterTriggerSlot } from '@monok-ui/adapters/react';
import { partClass, useTheme } from './theme.js';

export interface TriggerSlotProps extends React.HTMLAttributes<HTMLElement> {
  element: React.ReactNode;
  scope: string;
}

/**
 * Turns the caller's own button into the trigger instead of wrapping it in a second one.
 * Plain text and non-interactive elements get a real `<button>` around them.
 */
export const TriggerSlot = React.forwardRef<HTMLElement, TriggerSlotProps>(function TriggerSlot(
  { element, scope, className, ...own },
  ref
) {
  const theme = useTheme();
  const mergedClass = ['mk-glass', partClass(scope, 'trigger'), className].filter(Boolean).join(' ');
  const fallbackAttrs: Record<string, string | undefined> = {
    'data-scope': scope,
    'data-part': 'trigger',
    class: mergedClass,
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
  const cleanFallback: Record<string, string> = {};
  for (const [k, v] of Object.entries(fallbackAttrs)) {
    if (v !== undefined) cleanFallback[k] = v;
  }
  return (
    <AdapterTriggerSlot
      ref={ref}
      element={element}
      fallbackAttrs={cleanFallback}
      className={className}
      {...own}
    />
  );
});
