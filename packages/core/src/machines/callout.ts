export type CalloutTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface CalloutSemantics {
  tone: CalloutTone;
  role: 'status' | 'alert';
  ariaLive: 'polite' | 'assertive';
}

/**
 * Pure zero-DOM ARIA role mapping for Radix Themes-style Callout banners.
 */
export function getCalloutSemantics(tone: CalloutTone = 'info'): CalloutSemantics {
  if (tone === 'danger') {
    return { tone, role: 'alert', ariaLive: 'assertive' };
  }
  if (tone === 'warning') {
    return { tone, role: 'alert', ariaLive: 'polite' };
  }
  return { tone, role: 'status', ariaLive: 'polite' };
}
