import React from 'react';
import './dns-record-row.css';

export type DnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT';

export interface DnsRecordRowProps {
  recordType: DnsRecordType;
  host: string;
  value: string;
  ttlSeconds?: number;
  propagated?: boolean;
  onCopy?: (value: string) => void;
}

export function DnsRecordRow({
  recordType,
  host,
  value,
  ttlSeconds = 300,
  propagated = true,
  onCopy,
}: DnsRecordRowProps) {
  return (
    <article className="mk-cm-dns" data-type={recordType}>
      <div className="mk-cm-dns-main">
        <span className="mk-cm-dns-type">{recordType}</span>
        <strong>{host}</strong>
        <code className="mk-cm-dns-value">{value}</code>
      </div>
      <div className="mk-cm-dns-meta">
        <span>TTL {ttlSeconds}s</span>
        <span className="mk-cm-dns-status" data-propagated={propagated ? 'true' : 'false'}>
          {propagated ? 'Propagated' : 'Pending'}
        </span>
        {onCopy ? (
          <button type="button" onClick={() => onCopy(value)}>
            Copy
          </button>
        ) : null}
      </div>
    </article>
  );
}
