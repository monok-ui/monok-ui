'use client';

import React from 'react';

export interface FlightCardProps {
  flightNumber: string;
  originCode: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  gate?: string;
  status: 'on-time' | 'boarding' | 'delayed';
  onSelect?: () => void;
}

/**
 * Community FlightCard (React Web)
 * Independent third-party domain component requiring zero changes to @monok-ui/core.
 */
export function FlightCard({
  flightNumber,
  originCode,
  destinationCode,
  departureTime,
  arrivalTime,
  gate,
  status,
  onSelect,
}: FlightCardProps) {
  return (
    <article
      className="mk-flight-card"
      data-mk-status={status}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <header className="mk-flight-card__header">
        <span className="mk-flight-card__number">{flightNumber}</span>
        <span className="mk-flight-card__badge">{status.toUpperCase()}</span>
      </header>
      <div className="mk-flight-card__route">
        <div>
          <strong className="mk-flight-card__iata">{originCode}</strong>
          <span className="mk-flight-card__time">{departureTime}</span>
        </div>
        <span className="mk-flight-card__arrow" aria-hidden="true">-&gt;</span>
        <div>
          <strong className="mk-flight-card__iata">{destinationCode}</strong>
          <span className="mk-flight-card__time">{arrivalTime}</span>
        </div>
      </div>
      {gate ? <footer className="mk-flight-card__footer">Gate {gate}</footer> : null}
    </article>
  );
}
