/**
 * Zero-DOM ES2022 responsive media crop & focal-point calculator for Web, React Native, and mini-programs.
 * Clamps focal coordinates to [0, 1] and computes safe object-position percentages with zero NaN/div0.
 */

export interface FocalPoint {
  readonly x: number;
  readonly y: number;
}

export interface CropRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly objectPosition: string;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, value));
}

export function formatObjectPosition(focal: FocalPoint): string {
  const x = Math.round(clamp01(focal.x) * 1000) / 10;
  const y = Math.round(clamp01(focal.y) * 1000) / 10;
  return `${x}% ${y}%`;
}

export function computeCoverCrop(
  sourceWidth: number,
  sourceHeight: number,
  targetAspect: number,
  focal: FocalPoint = { x: 0.5, y: 0.5 },
): CropRect | null {
  if (
    !Number.isFinite(sourceWidth) ||
    !Number.isFinite(sourceHeight) ||
    !Number.isFinite(targetAspect) ||
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    targetAspect <= 0
  ) {
    return null;
  }

  const fx = clamp01(focal.x);
  const fy = clamp01(focal.y);
  const srcAspect = sourceWidth / sourceHeight;

  let width = sourceWidth;
  let height = sourceHeight;
  if (srcAspect > targetAspect) {
    width = sourceHeight * targetAspect;
  } else {
    height = sourceWidth / targetAspect;
  }

  const x = (sourceWidth - width) * fx;
  const y = (sourceHeight - height) * fy;
  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
    objectPosition: formatObjectPosition({ x: fx, y: fy }),
  };
}
