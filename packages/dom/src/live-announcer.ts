import type { LivePoliteness } from '@monok-ui/core';

interface AnnouncerRegions {
  polite: HTMLElement;
  assertive: HTMLElement;
  lastPoliteText: string;
  lastAssertiveText: string;
  politeToggle: boolean;
  assertiveToggle: boolean;
}

const registry = new WeakMap<Document, AnnouncerRegions>();

function createHiddenRegion(doc: Document, politeness: LivePoliteness): HTMLElement {
  const el = doc.createElement('div');
  el.setAttribute('data-monok-live-region', politeness);
  el.setAttribute('aria-live', politeness);
  el.setAttribute('aria-atomic', 'true');
  el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status');
  const style = el.style;
  style.position = 'fixed';
  style.width = '1px';
  style.height = '1px';
  style.padding = '0';
  style.margin = '-1px';
  style.overflow = 'hidden';
  style.clip = 'rect(0, 0, 0, 0)';
  style.whiteSpace = 'nowrap';
  style.border = '0';
  style.pointerEvents = 'none';
  doc.body.appendChild(el);
  return el;
}

function ensureRegions(doc: Document): AnnouncerRegions | null {
  if (!doc || !doc.body) return null;
  let regions = registry.get(doc);
  if (!regions) {
    regions = {
      polite: createHiddenRegion(doc, 'polite'),
      assertive: createHiddenRegion(doc, 'assertive'),
      lastPoliteText: '',
      lastAssertiveText: '',
      politeToggle: false,
      assertiveToggle: false,
    };
    registry.set(doc, regions);
  }
  return regions;
}

/**
 * SSR-safe per-document screen-reader announcer.
 * Alternates a trailing zero-width space (`\u200B`) when consecutive messages are identical
 * so VoiceOver / NVDA / TalkBack reliably re-announce repeated confirmations.
 */
export function announce(
  message: string,
  politeness: LivePoliteness = 'polite',
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined
): string {
  const trimmed = message.trim();
  if (!trimmed || !doc) return '';
  const regions = ensureRegions(doc);
  if (!regions) return '';

  if (politeness === 'assertive') {
    if (regions.lastAssertiveText === trimmed) {
      regions.assertiveToggle = !regions.assertiveToggle;
    } else {
      regions.assertiveToggle = false;
      regions.lastAssertiveText = trimmed;
    }
    const text = regions.assertiveToggle ? `${trimmed}\u200B` : trimmed;
    regions.assertive.textContent = text;
    return text;
  }

  if (regions.lastPoliteText === trimmed) {
    regions.politeToggle = !regions.politeToggle;
  } else {
    regions.politeToggle = false;
    regions.lastPoliteText = trimmed;
  }
  const text = regions.politeToggle ? `${trimmed}\u200B` : trimmed;
  regions.polite.textContent = text;
  return text;
}

export function clearAnnouncements(
  politeness?: LivePoliteness,
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined
): void {
  if (!doc) return;
  const regions = registry.get(doc);
  if (!regions) return;
  if (!politeness || politeness === 'polite') {
    regions.polite.textContent = '';
    regions.lastPoliteText = '';
    regions.politeToggle = false;
  }
  if (!politeness || politeness === 'assertive') {
    regions.assertive.textContent = '';
    regions.lastAssertiveText = '';
    regions.assertiveToggle = false;
  }
}

export function destroyLiveAnnouncer(
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined
): void {
  if (!doc) return;
  const regions = registry.get(doc);
  if (!regions) return;
  regions.polite.remove();
  regions.assertive.remove();
  registry.delete(doc);
}
