import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Checkbox, type CheckboxOption, type CheckboxProps } from '@monok-ui/cozy-island/react/checkbox';

const baseOptions: CheckboxOption[] = [
    { label: 'Apple', value: 'a' },
    { label: 'Banana', value: 'b' },
    { label: 'Cherry', value: 'c', disabled: true },
];

const setup = (props: Partial<CheckboxProps> = {}) => {
    const onChange = vi.fn();
    const utils = render(<Checkbox options={baseOptions} onChange={onChange} {...props} />);
    const getInputs = () => screen.getAllByRole('checkbox') as HTMLInputElement[];
    return { onChange, getInputs, user: userEvent.setup(), ...utils };
};

/** controlled wrapper: verifies sync behavior when driven by parent state. */
const ControlledHost = ({
    initial = [],
    onChange,
    ...rest
}: { initial?: Array<string | number>; onChange?: (v: Array<string | number>) => void } & Omit<
    CheckboxProps,
    'value' | 'defaultValue' | 'onChange' | 'options'
> &
    Partial<Pick<CheckboxProps, 'options'>>) => {
    const [val, setVal] = useState<Array<string | number>>(initial);
    return (
        <Checkbox
            options={baseOptions}
            {...rest}
            value={val}
            onChange={(v) => {
                setVal(v);
                onChange?.(v);
            }}
        />
    );
};

describe('Checkbox', () => {
    describe('rendering', () => {
        it('renders labels and corresponding checkbox inputs for all options', () => {
            const { getInputs } = setup();
            expect(getInputs()).toHaveLength(baseOptions.length);
            const group = screen.getByRole('group');
            baseOptions.forEach((o) => {
                expect(screen.getByText(String(o.label))).toBeInTheDocument();
                // a11y contract: label text must bind to input via for/id (scoped with within(group) to avoid ambiguity)
                expect(within(group).getByLabelText(o.label as string)).toHaveRole('checkbox');
            });
        });

        it('mounts inside a role="group" container for accessibility', () => {
            setup();
            const group = screen.getByRole('group');
            expect(within(group).getAllByRole('checkbox')).toHaveLength(baseOptions.length);
        });

        it('applies className and style to the root node', () => {
            setup({ className: 'my-cbx', style: { marginTop: 8 } });
            const group = screen.getByRole('group');
            expect(group).toHaveClass('my-cbx');
            expect(group).toHaveStyle({ marginTop: '8px' });
        });

        it.each(['small', 'middle', 'large'] as const)('supports size=%s', (size) => {
            setup({ size });
            const labels = screen.getAllByText(/Apple|Banana|Cherry/).map((n) => n.closest('label')!);
            labels.forEach((l) => expect(l).toHaveClass(`mk-island-checkbox-${size}`));
        });

        it.each(['horizontal', 'vertical'] as const)('supports direction=%s', (direction) => {
            setup({ direction });
            expect(screen.getByRole('group')).toHaveClass(`mk-island-checkbox-${direction}`);
        });

        it('gives each input a stable and unique id', () => {
            const { getInputs } = setup();
            const ids = getInputs().map((i) => i.id);
            expect(new Set(ids).size).toBe(ids.length);
            ids.forEach((id) => expect(id).toMatch(/^mk-island-cbx-/));
        });
    });

    describe('uncontrolled mode', () => {
        it('sets initial selected state with defaultValue', () => {
            const { getInputs } = setup({ defaultValue: ['a'] });
            const [a, b, c] = getInputs();
            expect(a).toBeChecked();
            expect(b).not.toBeChecked();
            expect(c).not.toBeChecked();
        });

        it('clicking an unselected option -> adds to selection and triggers onChange', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: ['a'] });
            await user.click(getInputs()[1]!);
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
            expect(getInputs()[1]).toBeChecked();
        });

        it('clicking a selected option -> removes from selection', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: ['a', 'b'] });
            await user.click(getInputs()[0]!);
            expect(onChange).toHaveBeenLastCalledWith(['b']);
            expect(getInputs()[0]).not.toBeChecked();
        });

        it('toggles normally when defaultValue is empty', async () => {
            const { user, onChange, getInputs } = setup();
            await user.click(getInputs()[0]!);
            expect(onChange).toHaveBeenLastCalledWith(['a']);
        });
    });

    describe('controlled mode', () => {
        it('value is controlled and component does not update itself', async () => {
            const onChange = vi.fn();
            render(<Checkbox options={baseOptions} value={[]} onChange={onChange} />);
            const inputs = screen.getAllByRole('checkbox') as HTMLInputElement[];

            await userEvent.click(inputs[0]!);
            expect(onChange).toHaveBeenCalledWith(['a']);
            // parent did not write value back, so UI must remain unselected
            expect(inputs[0]).not.toBeChecked();
        });

        it('UI updates in sync when parent writes value back', async () => {
            const onChange = vi.fn();
            render(<ControlledHost onChange={onChange} />);
            const inputs = screen.getAllByRole('checkbox') as HTMLInputElement[];

            await userEvent.click(inputs[0]!);
            expect(onChange).toHaveBeenLastCalledWith(['a']);
            expect(inputs[0]).toBeChecked();

            await userEvent.click(inputs[1]!);
            expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
            expect(inputs[1]).toBeChecked();

            await userEvent.click(inputs[0]!);
            expect(onChange).toHaveBeenLastCalledWith(['b']);
            expect(inputs[0]).not.toBeChecked();
        });

        it('ignores defaultValue in controlled mode', () => {
            render(<Checkbox options={baseOptions} value={['b']} defaultValue={['a']} />);
            const inputs = screen.getAllByRole('checkbox') as HTMLInputElement[];
            expect(inputs[0]).not.toBeChecked();
            expect(inputs[1]).toBeChecked();
        });
    });

    describe('disabled behavior', () => {
        it('single option disabled: click does not trigger onChange and input is not interactive', async () => {
            const { user, onChange, getInputs } = setup();
            const cherry = getInputs()[2];
            expect(cherry).toBeDisabled();
            await user.click(cherry!);
            expect(onChange).not.toHaveBeenCalled();
        });

        it('group-level disabled: all options are disabled and callback does not fire', async () => {
            const { user, onChange, getInputs } = setup({ disabled: true });
            getInputs().forEach((i) => expect(i).toBeDisabled());
            await user.click(getInputs()[0]!);
            expect(onChange).not.toHaveBeenCalled();
            expect(screen.getByRole('group')).toHaveClass('mk-island-checkbox-group-disabled');
        });

        it('group-level disabled takes precedence over option.disabled=false', async () => {
            const { user, onChange, getInputs } = setup({
                options: [{ label: 'Solo', value: 's' }],
                disabled: true,
            });
            await user.click(getInputs()[0]!);
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('keyboard accessibility', () => {
        it('Tab focuses input; Space toggles selection', async () => {
            const { user, onChange, getInputs } = setup();
            await user.tab();
            const [first] = getInputs();
            expect(first).toHaveFocus();
            await user.keyboard(' ');
            expect(onChange).toHaveBeenLastCalledWith(['a']);
        });
    });

    describe('value type compatibility', () => {
        it('supports number value type', async () => {
            const { user, onChange } = setup({
                options: [
                    { label: 'One', value: 1 },
                    { label: 'Two', value: 2 },
                ],
                defaultValue: [1],
            });
            const inputs = screen.getAllByRole('checkbox') as HTMLInputElement[];
            expect(inputs[0]).toBeChecked();
            await user.click(inputs[1]!);
            expect(onChange).toHaveBeenLastCalledWith([1, 2]);
        });
    });
});
