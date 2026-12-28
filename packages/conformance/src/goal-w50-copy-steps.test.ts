import { describe, expect, it, vi } from 'vitest';
import { createCopyFeedbackMachine } from '@monok-ui/core';

describe('Wave 50 Golden Milestone: CopyFeedback, StepsProgress & Wave 50 Adapters (MUI-P-257 / MUI-P-258)', () => {
  it('transitions CopyFeedback idle -> copied -> idle with injectable clock', () => {
    let now = 500;
    const onCopy = vi.fn();
    const statuses: string[] = [];
    const machine = createCopyFeedbackMachine({
      value: 'monok-cli',
      timeoutMs: 2000,
      now: () => now,
      onCopy,
      onStatusChange: (s) => statuses.push(s),
    });

    machine.send({ type: 'COPY_SUCCESS' });
    expect(machine.getSnapshot().copied).toBe(true);
    expect(onCopy).toHaveBeenCalledWith('monok-cli');

    now += 2100;
    machine.send({ type: 'TICK' });
    expect(machine.getSnapshot().status).toBe('idle');
    expect(statuses).toEqual(['copied', 'idle']);
    machine.destroy();
  });
});
