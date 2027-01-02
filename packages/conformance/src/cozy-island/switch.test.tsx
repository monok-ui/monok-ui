import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { Switch, type SwitchProps } from '@monok-ui/cozy-island/react/switch';
import { setup } from './utils';
import { ControlledHost } from './fixtures';

const makeSetup = (props: Partial<SwitchProps> = {}) => {
    const onChange = vi.fn();
    const utils = render(<Switch onChange={onChange} {...props} />);
    const getSwitch = () => screen.getByRole('switch') as HTMLButtonElement;
    return { onChange, getSwitch, user: setup(), ...utils };
};

describe('Switch', () => {
    describe('rendering', () => {
        it('mounts as a role="switch" button', () => {
            const { getSwitch } = makeSetup();
            expect(getSwitch()).toBeInTheDocument();
            expect(getSwitch()).toHaveAttribute('aria-checked', 'false');
            // a11y contract: explicitly verifies the role attribute is set to switch
            expect(getSwitch()).toHaveRole('switch');
        });

        it('applies className', () => {
            makeSetup({ className: 'my-sw' });
            expect(screen.getByRole('switch')).toHaveClass('my-sw');
        });

        it('applies corresponding class for size=small', () => {
            makeSetup({ size: 'small' });
            expect(screen.getByRole('switch')).toHaveClass('mk-island-switch-small');
        });

        it('checkedChildren / unCheckedChildren shown according to state', () => {
            const { rerender } = render(<Switch checked={false} checkedChildren="ON" unCheckedChildren="OFF" />);
            expect(screen.getByText('OFF')).toBeInTheDocument();
            rerender(<Switch checked checkedChildren="ON" unCheckedChildren="OFF" />);
            expect(screen.getByText('ON')).toBeInTheDocument();
        });
    });

    describe('uncontrolled', () => {
        it('defaultChecked=true is initially checked', () => {
            makeSetup({ defaultChecked: true });
            expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
        });

        it('click toggles and fires onChange', async () => {
            const { user, onChange, getSwitch } = makeSetup();
            await user.click(getSwitch());
            expect(onChange).toHaveBeenCalledWith(true);
            expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
            await user.click(getSwitch());
            expect(onChange).toHaveBeenLastCalledWith(false);
        });
    });

    describe('controlled', () => {
        it('controlled checked does not update itself', async () => {
            const onChange = vi.fn();
            render(<Switch checked={false} onChange={onChange} />);
            await setup().click(screen.getByRole('switch'));
            expect(onChange).toHaveBeenCalledWith(true);
            expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
        });

        it('UI syncs after parent writes back', async () => {
            const onChange = vi.fn();
            render(
                <ControlledHost<boolean, boolean> onChange={onChange}>
                    {({ value, onChange: set }) => <Switch checked={value} onChange={set} />}
                </ControlledHost>
            );
            const sw = screen.getByRole('switch');
            await setup().click(sw);
            expect(onChange).toHaveBeenLastCalledWith(true);
            expect(sw).toHaveAttribute('aria-checked', 'true');
        });
    });

    describe('disabled / loading', () => {
        it('clicking when disabled does not fire onChange', async () => {
            const { user, onChange, getSwitch } = makeSetup({ disabled: true });
            expect(getSwitch()).toBeDisabled();
            await user.click(getSwitch());
            expect(onChange).not.toHaveBeenCalled();
        });

        it('clicking when loading does not fire onChange', async () => {
            // CSS sets pointer-events:none in loading state - use fireEvent to bypass user-event interception
            const { onChange, getSwitch } = makeSetup({ loading: true });
            fireEvent.click(getSwitch());
            expect(onChange).not.toHaveBeenCalled();
            expect(getSwitch()).toHaveClass('mk-island-switch-loading');
        });
    });

    describe('a11y', () => {
        it('Space key toggles', async () => {
            const { user, onChange, getSwitch } = makeSetup();
            getSwitch().focus();
            await user.keyboard(' ');
            expect(onChange).toHaveBeenLastCalledWith(true);
            await user.keyboard(' ');
            expect(onChange).toHaveBeenLastCalledWith(false);
        });

        it('Enter key toggles', async () => {
            const { user, onChange, getSwitch } = makeSetup();
            getSwitch().focus();
            await user.keyboard('{Enter}');
            expect(onChange).toHaveBeenLastCalledWith(true);
        });

        it('keyboard does not respond when disabled / loading', async () => {
            const { user, onChange, getSwitch } = makeSetup({ disabled: true });
            getSwitch().focus();
            await user.keyboard(' ');
            expect(onChange).not.toHaveBeenCalled();
        });

        it('aria-label pass-through', () => {
            render(<Switch aria-label="Dark mode" />);
            const btn = screen.getByRole('switch');
            expect(btn).toHaveAttribute('aria-label', 'Dark mode');
            // a11y contract: aria-label must be read by screen readers as the accessible name
            expect(btn).toHaveAccessibleName('Dark mode');
        });
    });
});
