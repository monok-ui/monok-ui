'use client';

import * as React from 'react';
import { bindSheetDrag, connectSheetGrabber, type SheetDrag, type SheetSide } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { Dialog, type DialogProps } from './dialog.js';
import { useMergedRef } from '@monok-ui/adapters/react';

export type { SheetSide };

export interface SheetProps extends Omit<DialogProps, 'presentation' | 'presenceMode' | 'size'> {
  /** Width at the start or end: 400, 520 or 720 pixels. At the top and bottom it is up to 560 pixels wide. */
  size?: Exclude<DialogProps['size'], 'full'>;
  /** Edge of the screen it slides in from. `start` and `end` follow the reading direction. */
  side?: SheetSide;
  /** Lets a sheet at the bottom be dragged down to close it. On by default with `detents`. */
  draggable?: boolean;
  /** Heights a sheet at the bottom can be dragged to, from low to high: parts of the screen up to 1, or pixels. */
  detents?: readonly number[];
  /** Controlled height, as a position in `detents`. */
  detent?: number;
  /** Height it opens with. */
  defaultDetent?: number;
  /** Called with the new position in `detents`. */
  onDetentChange?: (index: number) => void;
}

const NONE: readonly number[] = [];

export const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  { side = 'end', size = 'sm', detents = NONE, draggable = detents.length > 0, detent, defaultDetent = 0, onDetentChange, children, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const [own, setOwn] = React.useState(defaultDetent);
  const [panel, setPanel] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, setPanel);
  const closeRef = React.useRef(() => {});
  const dragRef = React.useRef<SheetDrag | null>(null);
  const drags = draggable && side === 'bottom';
  const index = Math.min(detent ?? own, Math.max(0, detents.length - 1));
  const options = {
    detents,
    index,
    dismissible: rest.closeOnBackdrop !== false,
    onIndexChange: (next: number) => {
      setOwn(next);
      onDetentChange?.(next);
    },
    onDismiss: () => closeRef.current(),
  };
  const latest = React.useRef(options);
  latest.current = options;

  React.useEffect(() => {
    if (!panel || !drags) return;
    const drag = bindSheetDrag(panel, latest.current);
    dragRef.current = drag;
    return () => {
      dragRef.current = null;
      drag.destroy();
    };
  }, [panel, drags]);
  React.useEffect(() => dragRef.current?.update(latest.current));

  return (
    <Dialog {...rest} ref={mergedRef} size={size} presentation="sheet" presenceMode="animated" data-side={side}>
      {({ close }) => {
        closeRef.current = close;
        return (
          <>
            {drags ? (
              <div {...toPartProps(connectSheetGrabber({ label: messages.sheetHeight, index, count: detents.length }))} />
            ) : null}
            {typeof children === 'function' ? children({ close }) : children}
          </>
        );
      }}
    </Dialog>
  );
});
