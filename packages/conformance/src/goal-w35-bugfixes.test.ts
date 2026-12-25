import { describe, expect, it, vi } from 'vitest';
import { createTransferMachine } from '@monok-ui/core/transfer';
import { applyMentionReplacement } from '@monok-ui/core/mentions';

describe('Wave 35 bug regressions: transfer & mentions (MUI-P-175)', () => {
  it('transfer suppresses redundant onTargetChange on no-op moves', () => {
    const onTargetChange = vi.fn();
    const m = createTransferMachine({
      items: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
        { id: 'c', label: 'Gamma', disabled: true },
      ],
      defaultTargetIds: ['a'],
      onTargetChange,
    });

    m.send({ type: 'MOVE_TO_TARGET', ids: ['a', 'c'] });
    m.send({ type: 'MOVE_TO_SOURCE', ids: ['b'] });
    expect(onTargetChange).not.toHaveBeenCalled();

    m.send({ type: 'MOVE_TO_TARGET', ids: ['b'] });
    expect(onTargetChange).toHaveBeenCalledTimes(1);
    expect(onTargetChange).toHaveBeenCalledWith(['a', 'b']);
  });

  it('mentions clamps inverted or out-of-range slice indices cleanly', () => {
    const res = applyMentionReplacement(
      'hello @al world',
      { trigger: '@', query: 'al', startIndex: 8, endIndex: 6 },
      'alice'
    );
    expect(res.nextText).toBe('hello @a@alice l world');
    expect(res.nextCursor).toBe(8 + '@alice '.length);

    const oob = applyMentionReplacement(
      'hi',
      { trigger: '@', query: '', startIndex: -10, endIndex: 999 },
      'bob'
    );
    expect(oob.nextText).toBe('@bob ');
    expect(oob.nextCursor).toBe(5);
  });
});
