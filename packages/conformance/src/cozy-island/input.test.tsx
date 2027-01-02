import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { Input, type InputProps } from '@monok-ui/cozy-island/react/input';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

const makeSetup = (props: Partial<InputProps> = {}) => {
    const onChange = vi.fn();
    const utils = render(<Input onChange={onChange} {...props} />);
    const getInput = () => screen.getByRole('textbox') as HTMLInputElement;
    return { onChange, getInput, user: setup(), ...utils };
};

describe('Input', () => {
    describe('rendering', () => {
        it('renders basic textbox', () => {
            makeSetup();
            expect(screen.getByRole('textbox')).toBeInTheDocument();
        });

        it('applies size class', () => {
            makeSetup({ size: 'large' });
            expect(screen.getByRole('textbox').parentElement).toHaveClass('mk-island-input-wrapper-large');
        });

        it('applies error class when status=error', () => {
            makeSetup({ status: 'error' });
            const textbox = screen.getByRole('textbox');
            expect(textbox.parentElement).toHaveClass('mk-island-input-wrapper-error');
            // a11y contract: input should be marked aria-invalid=true in error state and recognized by toBeInvalid
            expect(textbox).toBeInvalid();
        });

        it('renders prefix / suffix', () => {
            makeSetup({
                prefix: <span data-testid="prefix">P</span>,
                suffix: <span data-testid="suffix">S</span>,
            });
            expect(screen.getByTestId('prefix')).toBeInTheDocument();
            expect(screen.getByTestId('suffix')).toBeInTheDocument();
        });
    });

    describe('uncontrolled', () => {
        it('sets initial value with defaultValue', () => {
            makeSetup({ defaultValue: 'hello' });
            expect(screen.getByRole('textbox')).toHaveValue('hello');
        });

        it('typing triggers onChange and updates value', async () => {
            const { user, onChange, getInput } = makeSetup();
            await user.type(getInput(), 'ab');
            expect(onChange).toHaveBeenCalled();
            expect(getInput()).toHaveValue('ab');
        });
    });

    describe('controlled', () => {
        it('works as controlled value', async () => {
            const onChange = vi.fn();
            render(
                <ControlledHost<string, string> initial="" onChange={onChange}>
                    {({ value, onChange: set }) => <Input value={value} onChange={(e) => set(e.target.value)} />}
                </ControlledHost>
            );
            await setup().type(screen.getByRole('textbox'), 'x');
            expect(onChange).toHaveBeenLastCalledWith('x');
            expect(screen.getByRole('textbox')).toHaveValue('x');
        });
    });

    describe('disabled / clear', () => {
        it('disables input and adds disabled class to wrapper when disabled', async () => {
            const { user, onChange } = makeSetup({ disabled: true, defaultValue: 'a' });
            const input = screen.getByRole('textbox');
            expect(input).toBeDisabled();
            await user.type(input, 'b');
            expect(onChange).not.toHaveBeenCalled();
            expect(input.parentElement).toHaveClass('mk-island-input-wrapper-disabled');
        });

        it('allowClear shows clear button, clears value on click, and triggers onClear/onChange', async () => {
            const onClear = vi.fn();
            const onChange = vi.fn();
            render(<Input allowClear defaultValue="abc" onChange={onChange} onClear={onClear} />);
            const clear = screen.getByRole('button');
            await setup().click(clear);
            expect(onClear).toHaveBeenCalled();
            expect(onChange).toHaveBeenCalled();
            expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
        });

        it('allowClear does not render clear button when value is empty', () => {
            render(<Input allowClear />);
            expect(screen.queryByRole('button')).not.toBeInTheDocument();
        });

        it('clear button supports keyboard focus and Enter activation', async () => {
            const onClear = vi.fn();
            render(<Input allowClear defaultValue="abc" onClear={onClear} />);
            const clear = screen.getByRole('button', { name: /Clear/ });
            // native button: focusable with Tab
            clear.focus();
            expect(clear).toHaveFocus();
            await setup().keyboard('{Enter}');
            expect(onClear).toHaveBeenCalled();
        });

        it('allows custom clearAriaLabel on clear button', () => {
            render(<Input allowClear defaultValue="abc" clearAriaLabel="Clear" />);
            const btn = screen.getByRole('button', { name: 'Clear' });
            expect(btn).toBeInTheDocument();
            // a11y contract: clear button is recognized as "Clear" by toHaveAccessibleName
            expect(btn).toHaveAccessibleName('Clear');
        });
    });
});

it('bug repro: event fired by clear is missing SyntheticEvent methods such as preventDefault', async () => {
    const onChange = vi.fn();
    render(<Input allowClear defaultValue="hello" name="username" onChange={onChange} />);
    const clearBtn = screen.getByRole('button');
    await act(async () => {
        clearBtn.click();
        await new Promise((r) => setTimeout(r, 0));
    });
    const eventArg = onChange.mock.calls[0]![0];
    // all expected SyntheticEvent methods are missing
    expect(typeof eventArg.preventDefault).toBe('function');
    expect(typeof eventArg.stopPropagation).toBe('function');
});

it('bug repro: event target fired by clear only has value and misses real input properties', async () => {
    const onChange = vi.fn();
    render(<Input allowClear defaultValue="hello" name="username" type="email" id="my-input" onChange={onChange} />);
    const clearBtn = screen.getByRole('button');
    await act(async () => {
        clearBtn.click();
        await new Promise((r) => setTimeout(r, 0));
    });
    const eventArg = onChange.mock.calls[0]![0];
    // ChangeEvent.target of a real input should have these properties
    expect(eventArg.target.name).toBe('username');
    expect(eventArg.target.type).toBe('email');
    expect(eventArg.target.id).toBe('my-input');
});
