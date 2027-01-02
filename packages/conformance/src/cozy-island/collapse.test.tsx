import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Collapse } from '@monok-ui/cozy-island/react/collapse';

describe('Collapse', () => {
    it('collapsed by default: button aria-expanded=false and shows a plus', () => {
        render(<Collapse question="Q" answer="A" />);
        const btn = screen.getByRole('button');
        expect(btn).toHaveAttribute('aria-expanded', 'false');
        expect(btn.querySelector('.lucide-plus')).toBeInTheDocument();
        // a11y contract: collapse button must use question text as its accessible name
        expect(btn).toHaveAccessibleName('Q');
    });

    it('initially expanded when defaultExpanded=true', () => {
        render(<Collapse question="Q" answer="A" defaultExpanded />);
        const btn = screen.getByRole('button');
        expect(btn).toHaveAttribute('aria-expanded', 'true');
        expect(btn.querySelector('.lucide-minus')).toBeInTheDocument();
    });

    it('toggles expanded state on click', async () => {
        const user = userEvent.setup();
        render(<Collapse question="Q" answer="A" />);
        const btn = screen.getByRole('button');
        await user.click(btn);
        expect(btn).toHaveAttribute('aria-expanded', 'true');
        await user.click(btn);
        expect(btn).toHaveAttribute('aria-expanded', 'false');
    });

    it('always renders question and answer content', () => {
        render(<Collapse question="My question" answer={<span data-testid="ans">Answer</span>} />);
        expect(screen.getByText('My question')).toBeInTheDocument();
        expect(screen.getByTestId('ans')).toBeInTheDocument();
    });

    it('button is disabled and click has no effect when disabled is true', async () => {
        const user = userEvent.setup();
        render(<Collapse question="Q" answer="A" disabled />);
        const btn = screen.getByRole('button');
        expect(btn).toBeDisabled();
        await user.click(btn);
        expect(btn).toHaveAttribute('aria-expanded', 'false');
    });

    it('applies className and style', () => {
        const { container } = render(<Collapse question="Q" answer="A" className="my-c" style={{ marginTop: 4 }} />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('my-c');
        expect(root).toHaveStyle({ marginTop: '4px' });
        expect(root).toHaveClass('mk-island-collapse-faq-card');
    });

    it('controlled usage: parent controls expansion (verifies defaultExpanded switch via remount)', async () => {
        const user = userEvent.setup();
        const Host = () => {
            const [open, setOpen] = useState(false);
            return (
                <div>
                    <button data-testid="ext" onClick={() => setOpen((v) => !v)}>
                        toggle
                    </button>
                    <Collapse key={String(open)} question="Q" answer="A" defaultExpanded={open} />
                </div>
            );
        };
        render(<Host />);
        await user.click(screen.getByTestId('ext'));
        expect(screen.getByRole('button', { name: /Q/ })).toHaveAttribute('aria-expanded', 'true');
    });

    describe('a11y', () => {
        it('header.aria-controls and panel.id are linked bidirectionally and panel exposes region role', () => {
            render(<Collapse question="Q" answer="A" />);
            const btn = screen.getByRole('button');
            const panel = screen.getByRole('region');
            expect(btn.getAttribute('aria-controls')).toBe(panel.id);
            expect(panel.getAttribute('aria-labelledby')).toBe(btn.id);
            expect(panel.id).toMatch(/^mk-island-collapse-/);
            // a11y contract: panel must explicitly expose the "region" role
            expect(panel).toHaveRole('region');
        });
    });
});
