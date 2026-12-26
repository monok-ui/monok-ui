import * as React from 'react';

export type ComparisonCellValue = boolean | string;

export interface PricingComparisonRowProps {
  feature: string;
  description?: string;
  values: readonly ComparisonCellValue[];
  planNames?: readonly string[];
  className?: string;
}

export function PricingComparisonRow({
  feature,
  description,
  values,
  planNames = [],
  className,
}: PricingComparisonRowProps): React.ReactElement {
  return (
    <div role="row" className={['mk-cm-cmp-row', className].filter(Boolean).join(' ')}>
      <div role="rowheader" className="mk-cm-cmp-feature">
        <span className="mk-cm-cmp-name">{feature}</span>
        {description ? <span className="mk-cm-cmp-desc">{description}</span> : null}
      </div>
      <div className="mk-cm-cmp-cells">
        {values.map((val, idx) => {
          const plan = planNames[idx] ? `${planNames[idx]}: ` : '';
          if (typeof val === 'boolean') {
            return (
              <span
                key={idx}
                role="cell"
                className="mk-cm-cmp-cell"
                data-included={val ? 'true' : 'false'}
                aria-label={`${plan}${val ? 'Included' : 'Not included'}`}
              >
                {val ? '✓' : '—'}
              </span>
            );
          }
          return (
            <span key={idx} role="cell" className="mk-cm-cmp-cell" aria-label={`${plan}${val}`}>
              {val}
            </span>
          );
        })}
      </div>
    </div>
  );
}
