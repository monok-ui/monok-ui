import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Rate, type RateProps } from '@monok-ui/cozy-island/react/rate';

const setup = (props: Partial<RateProps> = {}) => {
    const onChange = vi.fn();
    const utils = render(<Rate onChange={onChange} {...props} />);
    const getInputs = () => screen.getAllByRole('radio') as HTMLInputElement[];
    /** the active class goes on the label wrapping the input */
    const getLabels = () => getInputs().map((input) => input.closest('label') as HTMLLabelElement);
    const activeCount = () => getLabels().filter((label) => label.classList.contains('mk-island-rate-active')).length;
    return { onChange, getInputs, getLabels, activeCount, user: userEvent.setup(), ...utils };
};

/** controlled wrapper: verifies the component fully follows the parent state. */
const ControlledHost = ({ initial = 0, onChange }: { initial?: number; onChange?: (v: number) => void }) => {
    const [val, setVal] = useState(initial);
    return (
        <Rate
            value={val}
            onChange={(v) => {
                setVal(v);
                onChange?.(v);
            }}
        />
    );
};

describe('Rate', () => {
    describe('rendering', () => {
        it('renders 5 stars by default, all unselected', () => {
            const { getInputs, activeCount } = setup();
            expect(getInputs()).toHaveLength(5);
            getInputs().forEach((input) => expect(input).not.toBeChecked());
            expect(activeCount()).toBe(0);
        });

        it('count customizes the number of stars', () => {
            const { getInputs } = setup({ count: 10 });
            expect(getInputs()).toHaveLength(10);
        });

        it('defaultValue lights up the first N stars and selects the Nth star', () => {
            const { getInputs, activeCount } = setup({ defaultValue: 3 });
            expect(activeCount()).toBe(3);
            expect(getInputs()[2]).toBeChecked();
        });

        it('controlled value lights up the first N stars', () => {
            const { activeCount, getInputs } = setup({ value: 4 });
            expect(activeCount()).toBe(4);
            expect(getInputs()[3]).toBeChecked();
        });

        it('clamps the selected state when value exceeds count and still keeps one star reachable by Tab', () => {
            const { getInputs, activeCount } = setup({ count: 3, value: 5 });
            expect(activeCount()).toBe(3);
            expect(getInputs()[2]).toBeChecked();
            expect(getInputs().map((input) => input.tabIndex)).toEqual([-1, -1, 0]);
        });

        it('rounds fractional value to the nearest star (for showing average ratings)', () => {
            const { getInputs, activeCount } = setup({ value: 4.6 });
            expect(activeCount()).toBe(5);
            expect(getInputs()[4]).toBeChecked();
        });

        it('mounted inside a role="radiogroup" container and each star has an accessible name', () => {
            setup({ defaultValue: 2 });
            expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-label', 'Rating');
            expect(screen.getByRole('radio', { name: '3 stars' })).toBeInTheDocument();
        });

        it('supports custom aria-label overriding the default value', () => {
            setup({ 'aria-label': 'Rate the island' });
            expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-label', 'Rate the island');
        });

        it('applies className and style to the root node', () => {
            setup({ className: 'my-rate', style: { marginTop: 8 } });
            const root = screen.getByRole('radiogroup');
            expect(root).toHaveClass('my-rate');
            expect(root).toHaveStyle({ marginTop: '8px' });
        });
    });

    describe('size', () => {
        it.each(['small', 'middle', 'large'] as const)('supports size=%s', (size) => {
            setup({ size });
            expect(screen.getByRole('radiogroup')).toHaveClass(`mk-island-rate-${size}`);
        });
    });

    describe('interaction', () => {
        it('clicking the 3rd star fires onChange(3) and lights up the first 3 stars', async () => {
            const { user, onChange, getInputs, activeCount } = setup({ defaultValue: 0 });
            await user.click(getInputs()[2]!);
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith(3);
            expect(activeCount()).toBe(3);
            expect(getInputs()[2]).toBeChecked();
        });

        it('clicking a smaller value unlights the stars after it', async () => {
            const { user, onChange, getInputs, activeCount } = setup({ defaultValue: 5 });
            await user.click(getInputs()[1]!);
            expect(onChange).toHaveBeenLastCalledWith(2);
            expect(activeCount()).toBe(2);
            expect(getInputs()[4]).not.toBeChecked();
        });

        it('clicking the same star again clears the rating (allowClear is on by default)', async () => {
            const { user, onChange, activeCount } = setup({ defaultValue: 3 });
            const inputs = screen.getAllByRole('radio');
            await user.click(inputs[2]!);
            expect(onChange).toHaveBeenLastCalledWith(0);
            expect(activeCount()).toBe(0);
        });

        it('clicking the same star again with allowClear=false does not clear', async () => {
            const { user, onChange, getInputs, activeCount } = setup({ defaultValue: 3, allowClear: false });
            await user.click(getInputs()[2]!);
            expect(onChange).not.toHaveBeenCalled();
            expect(activeCount()).toBe(3);
        });

        it('controlled mode only calls onChange and display is decided by parent state', async () => {
            const onChange = vi.fn();
            render(<ControlledHost onChange={onChange} />);
            const user = userEvent.setup();
            const inputs = screen.getAllByRole('radio') as HTMLInputElement[];

            await user.click(inputs[3]!);
            expect(onChange).toHaveBeenLastCalledWith(4);
            expect(inputs[3]).toBeChecked();
            expect(inputs[4]).not.toBeChecked();

            await user.click(inputs[1]!);
            expect(onChange).toHaveBeenLastCalledWith(2);
            expect(inputs[1]).toBeChecked();
            expect(inputs[3]).not.toBeChecked();
        });

        it('in controlled mode clicking does not change the display by itself when value is unchanged', async () => {
            const onChange = vi.fn();
            render(<Rate value={2} onChange={onChange} />);
            const user = userEvent.setup();
            await user.click(screen.getAllByRole('radio')[4]!);
            expect(onChange).toHaveBeenLastCalledWith(5);
            expect(screen.getAllByRole('radio')[1]).toBeChecked();
        });
    });

    describe('readonly', () => {
        it('with readonly inputs are disabled, the container has aria-readonly and clicks are ignored', async () => {
            const { user, onChange, getInputs, activeCount } = setup({ defaultValue: 3, readonly: true });
            const root = screen.getByRole('radiogroup');
            expect(root).toHaveClass('mk-island-rate-readonly');
            expect(root).toHaveAttribute('aria-readonly', 'true');
            getInputs().forEach((input) => expect(input).toBeDisabled());

            await user.click(getInputs()[4]!);
            expect(onChange).not.toHaveBeenCalled();
            expect(activeCount()).toBe(3);
        });

        it('keyboard does not work with readonly', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 3, readonly: true });
            getInputs()[2]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).not.toHaveBeenCalled();
        });
    });

    describe('keyboard accessibility', () => {
        it('ArrowRight / ArrowUp add one star', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 2 });
            getInputs()[1]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).toHaveBeenLastCalledWith(3);
            expect(getInputs()[2]).toBeChecked();

            await user.keyboard('{ArrowUp}');
            expect(onChange).toHaveBeenLastCalledWith(4);
        });

        it('ArrowLeft / ArrowDown subtract one star, down to a minimum of 1', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 2 });
            getInputs()[1]!.focus();
            await user.keyboard('{ArrowLeft}');
            expect(onChange).toHaveBeenLastCalledWith(1);

            await user.keyboard('{ArrowDown}');
            expect(onChange).toHaveBeenLastCalledWith(1);
        });

        it('arrow keys start from 1 star when unrated', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 0 });
            getInputs()[0]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).toHaveBeenLastCalledWith(1);
        });

        it('Home / End jump to first and last', async () => {
            const { user, onChange, getInputs } = setup({ count: 10, defaultValue: 5 });
            getInputs()[4]!.focus();
            await user.keyboard('{End}');
            expect(onChange).toHaveBeenLastCalledWith(10);

            await user.keyboard('{Home}');
            expect(onChange).toHaveBeenLastCalledWith(1);
        });

        it('with a fractional controlled value moves and focuses by the rounded star count', async () => {
            const { user, onChange, getInputs } = setup({ value: 4.6 });
            getInputs()[4]!.focus();
            await user.keyboard('{ArrowLeft}');
            expect(onChange).toHaveBeenLastCalledWith(4);
            expect(document.activeElement).toBe(getInputs()[3]);
        });

        it('arrow keys stay in range when the controlled value exceeds count', async () => {
            const { user, onChange, getInputs } = setup({ count: 3, value: 5 });
            getInputs()[2]!.focus();
            await user.keyboard('{ArrowLeft}');
            expect(onChange).toHaveBeenLastCalledWith(2);
            expect(document.activeElement).toBe(getInputs()[1]);
        });

        it('keyboard selection dismisses the hover preview', async () => {
            const { user, getInputs, getLabels, activeCount } = setup({ defaultValue: 2 });
            await user.hover(getLabels()[4]!);
            expect(activeCount()).toBe(5);

            getInputs()[1]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(activeCount()).toBe(3);
        });

        it('ArrowRight stays unchanged after reaching the maximum', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 5 });
            getInputs()[4]!.focus();
            await user.keyboard('{ArrowRight}');
            expect(onChange).not.toHaveBeenCalled();
        });

        it('other keys do not change the rating', async () => {
            const { user, onChange, getInputs } = setup({ defaultValue: 3 });
            getInputs()[2]!.focus();
            await user.keyboard('a');
            expect(onChange).not.toHaveBeenCalled();
        });

        it('roving tabindex: only the currently selected star is reachable by Tab', () => {
            const { getInputs } = setup({ defaultValue: 3 });
            expect(getInputs().map((input) => input.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
        });

        it('the first star is the Tab stop when unrated', () => {
            const { getInputs } = setup();
            expect(getInputs().map((input) => input.tabIndex)).toEqual([0, -1, -1, -1, -1]);
        });
    });

    describe('hover preview', () => {
        it('hovering the 4th star previews the first 4 stars and restores the real rating on leave', async () => {
            const { user, getLabels, activeCount } = setup({ defaultValue: 2 });
            await user.hover(getLabels()[3]!);
            expect(activeCount()).toBe(4);

            await user.unhover(getLabels()[3]!);
            expect(activeCount()).toBe(2);
        });

        it('no preview with readonly', async () => {
            const { user, getLabels, activeCount } = setup({ defaultValue: 2, readonly: true });
            await user.hover(getLabels()[4]!);
            expect(activeCount()).toBe(2);
        });

        it('preview dismisses immediately after clicking to clear', async () => {
            const { user, getInputs, activeCount } = setup({ defaultValue: 3 });
            await user.hover(getInputs()[2]!);
            await user.click(getInputs()[2]!);
            expect(activeCount()).toBe(0);
        });
    });

    describe('selection animation', () => {
        it('plays pop and splash in order when adding stars', async () => {
            const { user, getInputs, container } = setup();
            await user.click(getInputs()[2]!);
            expect(container.querySelectorAll(`.mk-island-rate-pop`)).toHaveLength(3);
            expect(container.querySelectorAll(`.mk-island-rate-splash`)).toHaveLength(1);
            // animation delays increase in lighting order to create a staggered pop effect
            const delays = Array.from(container.querySelectorAll<HTMLElement>(`.mk-island-rate-pop`)).map((el) =>
                el.style.getPropertyValue('--mk-island-rate-pop-delay')
            );
            expect(delays).toEqual(['0ms', '60ms', '120ms']);
        });

        it('no animation when subtracting stars', async () => {
            const { user, getInputs, container } = setup({ defaultValue: 4 });
            await user.click(getInputs()[1]!);
            expect(container.querySelectorAll(`.mk-island-rate-pop`)).toHaveLength(0);
            expect(container.querySelectorAll(`.mk-island-rate-splash`)).toHaveLength(0);
        });

        it('no animation when clearing', async () => {
            const { user, getInputs, container } = setup({ defaultValue: 3 });
            await user.click(getInputs()[2]!);
            expect(container.querySelectorAll(`.mk-island-rate-pop`)).toHaveLength(0);
            expect(container.querySelectorAll(`.mk-island-rate-splash`)).toHaveLength(0);
        });

        it('re-selecting remounts splash to replay the animation', async () => {
            const { user, getInputs, container } = setup();
            await user.click(getInputs()[2]!);
            const first = container.querySelector(`.mk-island-rate-splash`);
            await user.click(getInputs()[2]!); // clear
            await user.click(getInputs()[2]!); // re-select 3 stars
            const second = container.querySelector(`.mk-island-rate-splash`);
            expect(second).toBeInTheDocument();
            expect(second).not.toBe(first);
        });
    });
});
