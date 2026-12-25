import { describe, expect, it, vi } from 'vitest';
import { createComboboxMachine, createPinInputMachine } from '@monok-ui/core';

describe('Wave 21: @monok-ui/core/pin-input hardening', () => {
  it('memoizes cells array identity across repeated getSnapshot calls', () => {
    const m = createPinInputMachine({ defaultValue: '12' });
    const c1 = m.getSnapshot().cells;
    const c2 = m.getSnapshot().cells;
    expect(c1).toBe(c2);
    expect(c1).toEqual(['1', '2', '', '', '', '']);
    m.destroy();
  });

  it('sanitizes SMS OTP paste in numericOnly mode, supports mid-code paste, and deduplicates onComplete', () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    const m = createPinInputMachine({ length: 6, numericOnly: true, onValueChange, onComplete });

    // Ignore non-digit single char
    m.send({ type: 'SET_CHAR', index: 0, char: 'a' });
    expect(m.getSnapshot().value).toBe('');

    // Paste formatted code from email/SMS
    m.send({ type: 'PASTE', text: 'Code: 123-456' });
    expect(m.getSnapshot().value).toBe('123456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');

    // Re-pasting identical complete code must NOT fire onComplete again
    m.send({ type: 'PASTE', text: '123 456' });
    expect(onComplete).toHaveBeenCalledTimes(1);

    // Mid-code splice paste preserves earlier digits
    m.send({ type: 'CLEAR' });
    m.send({ type: 'PASTE', text: '98' });
    m.send({ type: 'PASTE', text: '7654', index: 2 });
    expect(m.getSnapshot().value).toBe('987654');
    expect(onComplete).toHaveBeenCalledTimes(2);

    m.destroy();
  });

  it('memoizes combobox filteredItems and rejects disabled HIGHLIGHT', () => {
    const items = [
      { value: 'a', label: 'Apple' },
      { value: 'b', label: 'Banana', disabled: true },
      { value: 'c', label: 'Apricot' },
    ];
    const m = createComboboxMachine({ items, inputValue: 'ap' });
    const f1 = m.getSnapshot().filteredItems;
    const f2 = m.getSnapshot().filteredItems;
    expect(f1).toBe(f2);
    expect(f1.map((i) => i.value)).toEqual(['a', 'c']);

    m.send({ type: 'HIGHLIGHT', value: 'b' });
    expect(m.getSnapshot().highlightedValue).toBe('a');
    m.destroy();
  });
});
