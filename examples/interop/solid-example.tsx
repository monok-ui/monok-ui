// Tier-2 Light DOM interop: SolidJS signals drive controlled attributes while
// @monok-ui/wc wires roving tabindex, keyboard navigation, and ARIA roles in place.
import { createSignal, onMount, type JSX } from 'solid-js';

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'mk-wc-tabs': HTMLAttributes<HTMLElement> & {
        value?: string;
        'default-value'?: string;
        orientation?: 'horizontal' | 'vertical';
        'activation-mode'?: 'automatic' | 'manual';
        'on:mk-change'?: (event: CustomEvent<{ value: string }>) => void;
      };
      'mk-wc-slider': HTMLAttributes<HTMLElement> & {
        value?: string | number;
        'default-value'?: string | number;
        min?: string | number;
        max?: string | number;
        step?: string | number;
        label?: string;
        orientation?: 'horizontal' | 'vertical';
        'on:mk-change'?: (event: CustomEvent<{ value: number }>) => void;
      };
      'mk-wc-rating': HTMLAttributes<HTMLElement> & {
        value?: string | number;
        'default-value'?: string | number;
        max?: string | number;
        readonly?: boolean | '';
        'on:mk-change'?: (event: CustomEvent<{ value: number }>) => void;
      };
    }
  }
}

export function SolidInteropExample(): JSX.Element {
  const [activeTab, setActiveTab] = createSignal('audio');
  const [volume, setVolume] = createSignal(65);
  const [rating, setRating] = createSignal(4);

  onMount(async () => {
    await Promise.all([
      import('@monok-ui/wc/tabs/register'),
      import('@monok-ui/wc/slider/register'),
      import('@monok-ui/wc/rating/register'),
    ]);
  });

  return (
    <section
      data-mk-design="solid"
      data-mk-preset="crisp"
      data-mk-mode="light"
      style={{
        display: 'flex',
        'flex-direction': 'column',
        gap: '16px',
        padding: '20px',
        background: 'var(--mk-solid-surface)',
        border: '1px solid var(--mk-solid-border)',
        'border-radius': 'var(--mk-solid-radius-card)',
        color: 'var(--mk-solid-fg-primary)',
        'font-family': 'var(--mk-solid-font-sans)',
      }}
    >
      <h2>SolidJS + Monok UI Light DOM</h2>

      <mk-wc-tabs
        value={activeTab()}
        orientation="horizontal"
        activation-mode="automatic"
        on:mk-change={(e) => setActiveTab(e.detail.value)}
      >
        <div data-part="list" role="tablist">
          <button type="button" id="solid-tab-audio" data-part="trigger" data-value="audio">
            Audio
          </button>
          <button type="button" id="solid-tab-review" data-part="trigger" data-value="review">
            Review
          </button>
        </div>

        <div id="solid-panel-audio" data-part="panel" data-value="audio">
          <label>Volume: {volume()}%</label>
          <mk-wc-slider
            min={0}
            max={100}
            step={5}
            value={volume()}
            label="Output volume"
            on:mk-change={(e) => setVolume(e.detail.value)}
          >
            <div data-part="track">
              <div data-part="range" />
              <span data-part="thumb" />
            </div>
          </mk-wc-slider>
        </div>

        <div id="solid-panel-review" data-part="panel" data-value="review">
          <p>Selected rating: {rating()} / 5</p>
          <mk-wc-rating
            max={5}
            value={rating()}
            on:mk-change={(e) => setRating(e.detail.value)}
          >
            {[1, 2, 3, 4, 5].map((score) => (
              <button type="button" data-part="star" data-value={String(score)}>
                ★
              </button>
            ))}
          </mk-wc-rating>
        </div>
      </mk-wc-tabs>
    </section>
  );
}
