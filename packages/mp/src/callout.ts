export type MpCalloutTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface MpCalloutSemantics {
  tone: MpCalloutTone;
  role: 'status' | 'alert';
  ariaLive: 'polite' | 'assertive';
}

function normalizeMpCalloutTone(raw?: string): MpCalloutTone {
  switch (raw) {
    case 'neutral':
    case 'info':
    case 'success':
    case 'warning':
    case 'danger':
      return raw;
    default:
      return 'info';
  }
}

/**
 * Pure zero-DOM ES2022 ARIA role and live-region mapper for Callout banners,
 * safe for uni-app and WeChat Mini-Program runtimes.
 */
export function getMpCalloutSemantics(tone: MpCalloutTone | string = 'info'): MpCalloutSemantics {
  const normalized = normalizeMpCalloutTone(tone);
  if (normalized === 'danger') {
    return { tone: normalized, role: 'alert', ariaLive: 'assertive' };
  }
  if (normalized === 'warning') {
    return { tone: normalized, role: 'alert', ariaLive: 'polite' };
  }
  return { tone: normalized, role: 'status', ariaLive: 'polite' };
}
