import * as React from 'react';

export interface TeamSeatMeterProps {
  planName: string;
  usedSeats: number;
  totalSeats: number;
  pendingInvites?: number;
  pricePerSeat?: string;
  className?: string;
}

export function TeamSeatMeter({
  planName,
  usedSeats,
  totalSeats,
  pendingInvites = 0,
  pricePerSeat,
  className,
}: TeamSeatMeterProps): React.ReactElement {
  const safeTotal = Number.isFinite(totalSeats) && totalSeats > 0 ? Math.floor(totalSeats) : 1;
  const safeUsed = Number.isFinite(usedSeats) && usedSeats > 0 ? Math.floor(usedSeats) : 0;
  const safePending = Number.isFinite(pendingInvites) && pendingInvites > 0 ? Math.floor(pendingInvites) : 0;
  const usedPct = Math.min(100, Math.round((safeUsed / safeTotal) * 100));
  const pendingPct = Math.min(100 - usedPct, Math.round((safePending / safeTotal) * 100));
  const available = Math.max(0, safeTotal - safeUsed - safePending);

  return (
    <article className={['mk-cm-seat', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-seat-head">
        <span className="mk-cm-seat-plan">{planName}</span>
        {pricePerSeat ? <span className="mk-cm-seat-price">{pricePerSeat}</span> : null}
      </header>
      <div className="mk-cm-seat-nums">
        <span>
          {safeUsed} active{safePending > 0 ? ` · ${safePending} pending` : ''} / {safeTotal} seats
        </span>
        <span className="mk-cm-seat-avail">{available} available</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${planName} seat usage`}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={Math.min(safeTotal, safeUsed + safePending)}
        className="mk-cm-seat-track"
      >
        <div className="mk-cm-seat-fill" style={{ '--mk-seat-used': `${usedPct}%` } as React.CSSProperties} />
        {pendingPct > 0 ? (
          <div className="mk-cm-seat-pending" style={{ '--mk-seat-pending': `${pendingPct}%` } as React.CSSProperties} />
        ) : null}
      </div>
    </article>
  );
}
