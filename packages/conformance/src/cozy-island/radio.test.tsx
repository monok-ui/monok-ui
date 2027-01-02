import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { Radio, type RadioOption, type RadioProps } from '@monok-ui/cozy-island/react/radio';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

const baseOptions: RadioOption[] = [
    { label: 'Apple', value: 'a' },
    { label: 'Banana', value: 'b' },
    { label: 'Cherry', value: 'c', disabled: true },
];

const makeSetup = (props: Partial<RadioProps> = {}) => {
    const onChange = vi.fn();
    const utils = render(<Radio options={baseOptions} onChange={onChange} {...props} />);
    const getInputs = () => screen.getAllByRole('radio') as HTMLInputElement[];
    return { onChange, getInputs, user: setup(), ...utils };
};

describe('Radio', () => {
    describe('rendering', () => {
        it('renders every option label and its corresponding radio input', () => {
            const { getInputs } = makeSetup();
            expect(getInputs()).toHaveLength(baseOptions.length);
            const group = screen.getByRole('radiogroup');
            baseOptions.forEach((o) => {
                expect(screen.getByText(String(o.label))).toBeInTheDocument();
                // a11y contract: label text must be bound to the input via for/id (scoped with within(radiogroup) to avoid ambiguity)
                expect(within(group).getByLabelText(o.label as string)).toHaveRole('radio');
            });
        });

        it('mounted inside a role="radiogroup" container', () => {
            makeSetup();
            const group = screen.getByRole('radiogroup');
            expect(within(group).getAllByRole('radio')).toHaveLength(baseOptions.length);
        });

        it('applies className and style to the root node', () => {
            makeSetup({ className: 'my-radio', style: { marginTop: 8 } });
            const group = screen.getByRole('radiogroup');
            expect(group).toHaveClass('my-radio');
            expect(group).toHaveStyle({ marginTop: '8px' });
        });

        it.each(['small', 'middle', 'large'] as const)('supports size=%s', (size) => {
            makeSetup({ size });
            const labels = screen.getAllByText(/Apple|Banana|Cherry/).map((n) => n.closest('label')!);
            labels.forEach((l) => expect(l).toHaveClass(`mk-island-radio-${size}`));
        });

        it.each(['horizontal', 'vertical'] as const)('supports direction=%s', (direction) => {
            makeSetup({ direction });
            expect(screen.getByRole('radiogroup')).toHaveClass(`mk-island-radio-${direction}`);
        });

        it('all inputs share the same name (radio semantics)', () => {
            const { getInputs } = makeSetup();
            const names = getInputs().map((i) => i.name);
            expect(new Set(names).size).toBe(1);
        });
    });

    describe('uncontrolled mode', () => {
        it('sets initial selected state with defaultValue', () => {
            const { getInputs } = makeSetup({ defaultValue: 'b' });
            const [a, b] = getInputs();
            expect(a).not.toBeChecked();
            expect(b).toBeChecked();
        });

        it('clicking an option selects it and fires onChange', async () => {
            const { user, onChange, getInputs } = makeSetup();
            await user.click(getInputs()[0]!);
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenLastCalledWith('a');
            expect(getInputs()[0]).toBeChecked();
        });

        it('clicking another option replaces the previous selection', async () => {
            const { user, onChange, getInputs } = makeSetup({ defaultValue: 'a' });
            await user.click(getInputs()[1]!);
            expect(onChange).toHaveBeenLastCalledWith('b');
            expect(getInputs()[1]).toBeChecked();
            expect(getInputs()[0]).not.toBeChecked();
        });
    });

    describe('controlled mode', () => {
        it('value is controlled and the component does not update itself', async () => {
            const onChange = vi.fn();
            render(<Radio options={baseOptions} value="" onChange={onChange} />);
            const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
            await setup().click(inputs[0]!);
            expect(onChange).toHaveBeenCalledWith('a');
            expect(inputs[0]).not.toBeChecked();
        });

        it('UI updates in sync when parent writes value back', async () => {
            const onChange = vi.fn();
            render(
                <ControlledHost<string | number, string | number> onChange={onChange}>
                    {({ value, onChange: set }) => <Radio options={baseOptions} value={value} onChange={set} />}
                </ControlledHost>
            );
            const inputs = screen.getAllByRole('radio') as HTMLInputElement[];
            await setup().click(inputs[1]!);
            expect(onChange).toHaveBeenLastCalledWith('b');
            expect(inputs[1]).toBeChecked();
        });
    });

    describe('disabled behavior', () => {
        it('option disabled: clicking does not fire onChange', async () => {
            const { user, onChange, getInputs } = makeSetup();
            const cherry = getInputs()[2];
            expect(cherry).toBeDisabled();
            await user.click(cherry!);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('group-level disabled: every option is disabled', async () => {
            const { user, onChange, getInputs } = makeSetup({ disabled: true });
            getInputs().forEach((i) => expect(i).toBeDisabled());
            await user.click(getInputs()[0]!);
            expect(onChange).not.toHaveBeenCalled();
            expect(screen.getByRole('radiogroup')).toHaveClass('mk-island-radio-group-disabled');
        });
    });

    describe('keyboard accessibility', () => {
        it('skips a disabled first option and keeps a single Tab stop after the selected option becomes disabled dynamically', async () => {
            const options = [baseOptions[2]!, baseOptions[0]!, baseOptions[1]!];
            const { user, rerender, getInputs } = makeSetup({ options });
            await user.tab();
            expect(getInputs()[1]).toHaveFocus();
            await user.keyboard('{ArrowRight}');
            expect(getInputs()[2]).toBeChecked();
            rerender(<Radio options={[...options.slice(0, 2), { ...options[2]!, disabled: true }]} />);
            expect(getInputs().map((input) => input.tabIndex)).toEqual([-1, 0, -1]);
        });

        it('ArrowRight moves to the next enabled option and fires onChange', async () => {
            const { user, onChange, getInputs } = makeSetup({ defaultValue: 'a' });
            getInputs()[0]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).toHaveBeenLastCalledWith('b');
            expect(getInputs()[1]).toBeChecked();
        });

        it('ArrowLeft moves to the previous enabled option', async () => {
            const { user, onChange, getInputs } = makeSetup({ defaultValue: 'b' });
            getInputs()[1]!.focus();
            await user.keyboard('{ArrowLeft}');
            expect(onChange).toHaveBeenLastCalledWith('a');
        });

        it('Home/End jump to the first and last enabled options', async () => {
            const { user, onChange, getInputs } = makeSetup({ defaultValue: 'a' });
            getInputs()[0]!.focus();
            await user.keyboard('{End}');
            // 'c' is disabled, End goes to the last entry of enabledIndices = 'b'
            expect(onChange).toHaveBeenLastCalledWith('b');
            await user.keyboard('{Home}');
            expect(onChange).toHaveBeenLastCalledWith('a');
        });
    });

    it('takes a name for the group', () => {
        render(<Radio aria-label="Shipping" options={[{ label: 'A', value: 'a' }]} />);
        expect(screen.getByRole('radiogroup', { name: 'Shipping' })).toBeInTheDocument();
    });
});

// vi is already used in several places
