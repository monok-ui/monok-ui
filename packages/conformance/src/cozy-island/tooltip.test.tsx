import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tooltip } from '@monok-ui/cozy-island/react/tooltip';

describe('Tooltip', () => {
    it('hidden by default: role="tooltip" exists but aria-hidden=true', () => {
        render(
            <Tooltip title="hi">
                <button>btn</button>
            </Tooltip>
        );
        const tip = screen.getByRole('tooltip', { hidden: true });
        expect(tip).toHaveAttribute('aria-hidden', 'true');
        expect(tip).not.toHaveClass('mk-island-tooltip-visible');
        // jest-dom v6: explicit role check
        // note: when tooltip is hidden aria-hidden=true excludes its subtree from the accessibility tree,
        // so toHaveAccessibleName('hi') does not apply here (it should be empty per WAI-ARIA);
        // accessible name checks are covered in the visible state (trigger aria-describedby).
        expect(tip).toHaveRole('tooltip');
    });

    it('shows on hover and hides on leave', async () => {
        const user = userEvent.setup();
        render(
            <Tooltip title="hi" trigger="hover">
                <button>btn</button>
            </Tooltip>
        );
        const trigger = screen.getByText('btn');
        const tip = screen.getByRole('tooltip', { hidden: true });
        await user.hover(trigger);
        expect(tip).toHaveClass('mk-island-tooltip-visible');
        expect(tip).toHaveAttribute('aria-hidden', 'false');
        await user.unhover(trigger);
        // 100ms hide debounce
        await act(async () => {
            await new Promise((r) => setTimeout(r, 150));
        });
        expect(tip).not.toHaveClass('mk-island-tooltip-visible');
    });

    it('shows on focus', async () => {
        const user = userEvent.setup();
        render(
            <Tooltip title="hi" trigger="focus">
                <button>btn</button>
            </Tooltip>
        );
        await user.tab();
        const tip = screen.getByRole('tooltip', { hidden: true });
        expect(tip).toHaveClass('mk-island-tooltip-visible');
    });

    it('click trigger: clicking again closes it', async () => {
        const user = userEvent.setup();
        render(
            <Tooltip title="hi" trigger="click">
                <button>btn</button>
            </Tooltip>
        );
        const trigger = screen.getByText('btn');
        const tip = screen.getByRole('tooltip', { hidden: true });
        await user.click(trigger);
        expect(tip).toHaveClass('mk-island-tooltip-visible');
        await user.click(trigger);
        expect(tip).not.toHaveClass('mk-island-tooltip-visible');
    });

    it('placement class applied by position', () => {
        render(
            <Tooltip title="hi" placement="bottom-start">
                <button>btn</button>
            </Tooltip>
        );
        expect(screen.getByRole('tooltip', { hidden: true })).toHaveClass('mk-island-tooltip-bottom-start');
    });

    it('variant=island applies the island class', () => {
        render(
            <Tooltip title="hi" variant="blob">
                <button>btn</button>
            </Tooltip>
        );
        expect(screen.getByRole('tooltip', { hidden: true })).toHaveClass('mk-island-tooltip-blob');
    });

    it('preserves event handlers of the child element', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <Tooltip title="hi" trigger="click">
                <button onClick={onClick}>btn</button>
            </Tooltip>
        );
        await user.click(screen.getByText('btn'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    describe('a11y', () => {
        it('when visible trigger.aria-describedby points to tooltip.id', async () => {
            const user = userEvent.setup();
            render(
                <Tooltip title="hi" trigger="click">
                    <button>btn</button>
                </Tooltip>
            );
            const trigger = screen.getByText('btn');
            const tip = screen.getByRole('tooltip', { hidden: true });
            expect(trigger).not.toHaveAttribute('aria-describedby');
            await user.click(trigger);
            expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
            expect(tip.id).toMatch(/^mk-island-tooltip-/);
            // jest-dom v6: derive accessible description from aria-describedby
            expect(trigger).toHaveAccessibleDescription('hi');
        });

        it('when hidden trigger has no aria-describedby (keeps the child original value)', async () => {
            const user = userEvent.setup();
            render(
                <Tooltip title="hi" trigger="click">
                    <button aria-describedby="ext-help">btn</button>
                </Tooltip>
            );
            const trigger = screen.getByText('btn');
            // hidden: keep only the external value
            expect(trigger.getAttribute('aria-describedby')).toBe('ext-help');
            // visible: concatenate the external value and tooltip id
            await user.click(trigger);
            const tip = screen.getByRole('tooltip', { hidden: true });
            expect(trigger.getAttribute('aria-describedby')).toBe(`ext-help ${tip.id}`);
        });
    });
});
