/**
 * Pure zero-DOM handwritten signature stroke -> SVG path serializer (Vant 4 Signature inspired).
 * Produces crisp quadratic-midpoint SVG paths with zero canvas dependency.
 */
export interface StrokePoint {
  x: number;
  y: number;
}

export type SignatureStroke = StrokePoint[];

function fmt(n: number): string {
  return Number.isFinite(n) ? (Math.round(n * 10) / 10).toString() : '0';
}

export function strokeToSvgPath(points: SignatureStroke): string {
  if (points.length === 0) return '';
  const first = points[0]!;
  if (points.length === 1) {
    return `M ${fmt(first.x)} ${fmt(first.y)} L ${fmt(first.x + 0.1)} ${fmt(first.y + 0.1)}`;
  }

  let d = `M ${fmt(first.x)} ${fmt(first.y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const curr = points[i]!;
    const next = points[i + 1]!;
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    d += ` Q ${fmt(curr.x)} ${fmt(curr.y)} ${fmt(midX)} ${fmt(midY)}`;
  }
  const last = points[points.length - 1]!;
  d += ` L ${fmt(last.x)} ${fmt(last.y)}`;
  return d;
}

export function strokesToSvgPaths(strokes: SignatureStroke[]): string[] {
  return strokes.map(strokeToSvgPath).filter((p) => p.length > 0);
}
