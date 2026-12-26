import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  createStepQueueMachine,
  maskEmail,
  maskLast4,
  maskSecret,
} from '@monok-ui/core';
import { MaskedValueText, QueueStatusPill } from '@monok-ui/react';

describe('Wave 60: PrivacyMask, StepQueue & 50 CSS Milestone (MUI-P-304 / MUI-P-305)', () => {
  it('masks last4, email, and secrets identically to native MonokPrivacyMaskService', () => {
    expect(maskLast4('4242424242421234')).toBe('•••• 1234');
    expect(maskEmail('alice@monok.ui')).toBe('a***@monok.ui');
    expect(maskEmail('a@monok.ui')).toBe('*@monok.ui');
    expect(maskSecret('sk_live_abcdefgh1234')).toBe('sk_••••1234');
    expect(maskSecret('short')).toBe('•••••');
  });

  it('advances FIFO StepQueue across complete, skip, fail, and reset with memoized snapshots', () => {
    const q = createStepQueueMachine({
      items: [
        { id: 'build', label: 'Build' },
        { id: 'lint', label: 'Lint' },
        { id: 'deploy', label: 'Deploy' },
      ],
    });
    const initialRef = q.getSnapshot().items;
    expect(q.getSnapshot().items).toBe(initialRef);
    expect(q.getSnapshot().activeId).toBe('build');

    q.send({ type: 'COMPLETE_ACTIVE' });
    q.send({ type: 'SKIP_ACTIVE' });
    q.send({ type: 'FAIL_ACTIVE' });
    expect(q.getSnapshot().isFinished).toBe(true);
    expect(q.getSnapshot().completedCount).toBe(2);
    expect(q.getSnapshot().failedCount).toBe(1);

    q.send({ type: 'RESET' });
    expect(q.getSnapshot().activeId).toBe('build');
    q.destroy();
  });

  it('renders MaskedValueText and QueueStatusPill cleanly during SSR', () => {
    expect(
      renderToStaticMarkup(React.createElement(MaskedValueText, { value: 'alice@monok.ui', kind: 'email' }))
    ).toContain('a***@monok.ui');
    expect(
      renderToStaticMarkup(
        React.createElement(QueueStatusPill, { completedCount: 2, totalCount: 3, failedCount: 1 })
      )
    ).toContain('1 failed');
  });
});
