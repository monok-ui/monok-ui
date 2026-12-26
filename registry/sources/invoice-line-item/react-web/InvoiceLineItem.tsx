import React from 'react';
import './invoice-line-item.css';

export interface InvoiceLineItemProps {
  description: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  taxLabel?: string;
}

export function InvoiceLineItem({
  description,
  quantity,
  unitPrice,
  subtotal,
  taxLabel,
}: InvoiceLineItemProps) {
  return (
    <article className="mk-cm-invoice">
      <div className="mk-cm-invoice-main">
        <span className="mk-cm-invoice-title">{description}</span>
        <span className="mk-cm-invoice-meta">
          <span>Qty {quantity}</span>
          <span>Unit {unitPrice}</span>
        </span>
      </div>
      <div className="mk-cm-invoice-amounts">
        {taxLabel ? <span className="mk-cm-invoice-tax">{taxLabel}</span> : null}
        <strong className="mk-cm-invoice-total">{subtotal}</strong>
      </div>
    </article>
  );
}
