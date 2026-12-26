import * as React from 'react';

export interface BillingCycleCardProps {
  planName: string;
  cadence: 'monthly' | 'annual';
  amountLabel: string;
  renewalDate: string;
  cardLast4: string;
  className?: string;
}

export function BillingCycleCard({
  planName,
  cadence,
  amountLabel,
  renewalDate,
  cardLast4,
  className,
}: BillingCycleCardProps): React.ReactElement {
  return (
    <article className={['mk-cm-billing', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-billing-head">
        <strong className="mk-cm-billing-plan">{planName}</strong>
        <span className="mk-cm-billing-cadence">
          {cadence === 'annual' ? 'Annual' : 'Monthly'}
        </span>
      </header>
      <div className="mk-cm-billing-amount">{amountLabel}</div>
      <div className="mk-cm-billing-meta">
        <span>Renews {renewalDate}</span>
        <span>Card •••• {cardLast4.slice(-4)}</span>
      </div>
    </article>
  );
}
