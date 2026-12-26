import * as React from 'react';
import './payload-encoding-pill.css';

export interface PayloadEncodingPillProps {
  encoding: string;
  savingsPercent?: number;
  className?: string;
}

export function PayloadEncodingPill({
  encoding,
  savingsPercent,
  className,
}: PayloadEncodingPillProps): React.ReactElement {
  return (
    <span className={className ? `mk-enc-pill ${className}` : 'mk-enc-pill'} data-encoding={encoding}>
      <code className="mk-enc-pill__name">{encoding}</code>
      {typeof savingsPercent === 'number' ? <span className="mk-enc-pill__save">-{Math.round(savingsPercent)}%</span> : null}
    </span>
  );
}
