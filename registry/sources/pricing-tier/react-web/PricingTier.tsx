'use client';

import * as React from 'react';

export interface PricingTierProps {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: readonly string[];
  ctaLabel: string;
  highlighted?: boolean;
  badge?: string;
  onSelect?: () => void;
  className?: string;
}

/**
 * Independent community Sculpted Solid pricing tier card.
 * Zero core coupling, zero backdrop-filter, tabular numerals, logical CSS, forced-colors HCM.
 */
export function PricingTier({
  name,
  price,
  period = '/ month',
  description,
  features,
  ctaLabel,
  highlighted = false,
  badge = 'Recommended',
  onSelect,
  className,
}: PricingTierProps) {
  const cls = ['mk-community-pricing', className].filter(Boolean).join(' ');
  return (
    <article className={cls} data-highlighted={highlighted ? 'true' : undefined}>
      <header className="mk-community-pricing__header">
        <h3 className="mk-community-pricing__name">{name}</h3>
        {highlighted ? <span className="mk-community-pricing__badge">{badge}</span> : null}
      </header>

      <div className="mk-community-pricing__price-row">
        <span className="mk-community-pricing__price">{price}</span>
        {period ? <span className="mk-community-pricing__period">{period}</span> : null}
      </div>

      {description ? <p className="mk-community-pricing__desc">{description}</p> : null}

      <ul className="mk-community-pricing__features">
        {features.map((feature, idx) => (
          <li key={idx} className="mk-community-pricing__feature">
            <span aria-hidden="true" className="mk-community-pricing__check">✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="mk-community-pricing__cta"
        onClick={onSelect}
      >
        {ctaLabel}
      </button>
    </article>
  );
}
