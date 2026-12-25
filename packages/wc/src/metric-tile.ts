import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_METRIC_TILE_TAG = 'mk-wc-metric-tile';

export type MonokMetricTrend = 'up' | 'down' | 'flat';

function normalizeTrend(raw: string | null): MonokMetricTrend {
  if (raw === 'up' || raw === 'down') return raw;
  return 'flat';
}

function trendPhrase(trend: MonokMetricTrend): string {
  if (trend === 'up') return 'Trending up';
  if (trend === 'down') return 'Trending down';
  return 'No change';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-metric-tile>`.
 * Synchronizes `data-trend` (`up` / `down` / `flat`) and an accessible
 * `aria-label` on `[data-part="delta"]` with zero charting engine or DOM replacement.
 */
export class MonokMetricTileElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['trend', 'label'];
  }

  private generatedDeltaLabel: string | null = null;

  get trend(): MonokMetricTrend {
    return normalizeTrend(this.getAttribute('trend'));
  }

  set trend(next: MonokMetricTrend) {
    this.setAttribute('trend', normalizeTrend(next));
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getDelta(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="delta"]');
    return candidate && candidate.closest(MONOK_METRIC_TILE_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const trend = this.trend;

    this.setAttribute('data-scope', 'metric-tile');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-trend', trend);

    const label = this.getAttribute('label');
    if (label && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', label);
    }

    const delta = this.getDelta();
    if (delta) {
      delta.setAttribute('data-scope', 'metric-tile');
      delta.setAttribute('data-trend', trend);
      const currentAria = delta.getAttribute('aria-label');
      if (currentAria === null || currentAria === this.generatedDeltaLabel) {
        const deltaText = (delta.textContent ?? '').trim();
        const nextAria = deltaText ? `${trendPhrase(trend)}: ${deltaText}` : trendPhrase(trend);
        delta.setAttribute('aria-label', nextAria);
        this.generatedDeltaLabel = nextAria;
      }
    }
  }
}

export function registerMonokMetricTile(): boolean {
  return defineCustomElementOnce(MONOK_METRIC_TILE_TAG, MonokMetricTileElement);
}
