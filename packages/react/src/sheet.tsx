'use client';

import * as React from 'react';
import type { SheetSide } from '@monok-ui/dom';
import { Dialog, type DialogProps } from './dialog.js';

export type { SheetSide };

export interface SheetProps extends Omit<DialogProps, 'presentation' | 'presenceMode' | 'size'> {
  /** Width at the start or end: 400, 520 or 720 pixels. At the top and bottom it is up to 560 pixels wide. */
  size?: DialogProps['size'];
  /** Edge of the screen it slides in from. `start` and `end` follow the reading direction. */
  side?: SheetSide;
}

export const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  { side = 'end', size = 'sm', ...rest },
  ref
) {
  return <Dialog {...rest} ref={ref} size={size} presentation="sheet" presenceMode="animated" data-side={side} />;
});
