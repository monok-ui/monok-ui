export type FloatingSide = 'top' | 'bottom' | 'left' | 'right';
export type FloatingAlign = 'start' | 'center' | 'end';

export interface RectMetrics {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SizeMetrics {
  width: number;
  height: number;
}

export interface FloatingPositionInput {
  anchor: RectMetrics;
  floating: SizeMetrics;
  viewport: SizeMetrics;
  side?: FloatingSide;
  align?: FloatingAlign;
  sideOffset?: number;
  collisionPadding?: number;
  rtl?: boolean;
  flip?: boolean;
}

export interface FloatingPositionResult {
  x: number;
  y: number;
  side: FloatingSide;
  align: FloatingAlign;
  flipped: boolean;
}

function oppositeSide(side: FloatingSide): FloatingSide {
  switch (side) {
    case 'top':
      return 'bottom';
    case 'bottom':
      return 'top';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}

/**
 * Pure zero-DOM floating popover/tooltip positioner (collision flip + viewport shift + RTL alignment).
 * Consumes plain numeric metrics so Web `getBoundingClientRect`, RN `measureInWindow`, and
 * Mini-Program `boundingClientRect` all share identical geometry.
 */
export function computeFloatingPosition(input: FloatingPositionInput): FloatingPositionResult {
  const { anchor, floating, viewport } = input;
  const sideOffset = input.sideOffset ?? 8;
  const padding = input.collisionPadding ?? 8;
  const requestedSide: FloatingSide = input.side ?? 'bottom';
  const align: FloatingAlign = input.align ?? 'start';
  const shouldFlip = input.flip ?? true;
  const rtl = Boolean(input.rtl);

  const computeCoords = (side: FloatingSide): { x: number; y: number } => {
    const isVertical = side === 'top' || side === 'bottom';
    if (isVertical) {
      const y =
        side === 'bottom'
          ? anchor.y + anchor.height + sideOffset
          : anchor.y - floating.height - sideOffset;
      let x: number;
      if (align === 'center') {
        x = anchor.x + (anchor.width - floating.width) / 2;
      } else if ((align === 'start' && !rtl) || (align === 'end' && rtl)) {
        x = anchor.x;
      } else {
        x = anchor.x + anchor.width - floating.width;
      }
      return { x, y };
    }

    const x =
      side === 'right'
        ? anchor.x + anchor.width + sideOffset
        : anchor.x - floating.width - sideOffset;
    let y: number;
    if (align === 'center') y = anchor.y + (anchor.height - floating.height) / 2;
    else if (align === 'start') y = anchor.y;
    else y = anchor.y + anchor.height - floating.height;
    return { x, y };
  };

  let side = requestedSide;
  let flipped = false;
  let coords = computeCoords(side);

  if (shouldFlip) {
    const overflowsMain =
      (side === 'bottom' && coords.y + floating.height > viewport.height - padding) ||
      (side === 'top' && coords.y < padding) ||
      (side === 'right' && coords.x + floating.width > viewport.width - padding) ||
      (side === 'left' && coords.x < padding);
    if (overflowsMain) {
      const altSide = oppositeSide(side);
      const altCoords = computeCoords(altSide);
      const altFits =
        (altSide === 'bottom' && altCoords.y + floating.height <= viewport.height - padding) ||
        (altSide === 'top' && altCoords.y >= padding) ||
        (altSide === 'right' && altCoords.x + floating.width <= viewport.width - padding) ||
        (altSide === 'left' && altCoords.x >= padding);
      if (altFits) {
        side = altSide;
        coords = altCoords;
        flipped = true;
      }
    }
  }

  const maxX = Math.max(padding, viewport.width - floating.width - padding);
  const maxY = Math.max(padding, viewport.height - floating.height - padding);

  return {
    x: Math.min(maxX, Math.max(padding, coords.x)),
    y: Math.min(maxY, Math.max(padding, coords.y)),
    side,
    align,
    flipped,
  };
}
