import React from 'react';
import './member-invite-row.css';

export type MemberInviteStatus = 'pending' | 'accepted' | 'expired';

export interface MemberInviteRowProps {
  email: string;
  role: string;
  invitedBy?: string;
  expiresAt?: string;
  status?: MemberInviteStatus;
  onResend?: (email: string) => void;
  onRevoke?: (email: string) => void;
}

export function MemberInviteRow({
  email,
  role,
  invitedBy,
  expiresAt,
  status = 'pending',
  onResend,
  onRevoke,
}: MemberInviteRowProps) {
  return (
    <article className="mk-cm-invite" data-status={status}>
      <div className="mk-cm-invite-main">
        <span className="mk-cm-invite-email">{email}</span>
        <span className="mk-cm-invite-meta">
          <span>{role}</span>
          {invitedBy ? <span>Invited by {invitedBy}</span> : null}
          {expiresAt ? <span>Expires {expiresAt}</span> : null}
        </span>
      </div>
      <div className="mk-cm-invite-controls">
        <span className="mk-cm-invite-badge" data-status={status}>
          {status}
        </span>
        {status !== 'accepted' && onResend ? (
          <button
            type="button"
            className="mk-cm-invite-btn"
            onClick={() => onResend(email)}
          >
            Resend
          </button>
        ) : null}
        {status !== 'accepted' && onRevoke ? (
          <button
            type="button"
            className="mk-cm-invite-btn"
            data-tone="danger"
            onClick={() => onRevoke(email)}
          >
            Revoke
          </button>
        ) : null}
      </div>
    </article>
  );
}
