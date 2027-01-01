'use client';

import * as React from 'react';
import { TriggerSlot as AdapterTriggerSlot } from '@monok-ui/adapters/react';

export interface TriggerSlotProps extends React.HTMLAttributes<HTMLElement> {
  element: React.ReactNode;
  scope: string;
}

/**
 * Turns the caller's own button into the trigger instead of wrapping it in a second one.
 * Plain text and non-interactive elements get a real `<button>` around them.
 */
export const TriggerSlot = React.forwardRef<HTMLElement, TriggerSlotProps>(function TriggerSlot(
  { element, scope, ...own },
  ref
) {
  return (
    <AdapterTriggerSlot
      ref={ref}
      element={element}
      fallbackAttrs={{ 'data-scope': scope, 'data-part': 'trigger' }}
      {...own}
    />
  );
});
