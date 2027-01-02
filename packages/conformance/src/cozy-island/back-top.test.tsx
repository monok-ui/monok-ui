import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BackTop } from '@monok-ui/cozy-island/react/back-top';

describe('BackTop', () => {
    it('hidden by default (no visible class)', () => {
        const { container } = render(<BackTop />);
        const el = container.firstChild as HTMLElement;
        expect(el).toBeInTheDocument();
        expect(el).not.toHaveClass('mk-island-back-top-visible');
    });

    it('renders default icon (RocketIcon of Lucide)', () => {
        const { container } = render(<BackTop />);
        const svg = container.querySelector('svg');
        expect(svg).toBeInTheDocument();
        expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
        // decorative only: accessible name is provided by aria-label on the outer role="button"
        expect(svg).toHaveAttribute('aria-hidden', 'true');
    });

    it('triggers onClick on click', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        const { container } = render(<BackTop onClick={onClick} />);
        const el = container.firstChild as HTMLElement;
        await user.click(el);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('applies custom className and style', () => {
        const { container } = render(<BackTop className="custom" style={{ bottom: 100 }} />);
        const el = container.firstChild as HTMLElement;
        expect(el).toHaveClass('custom');
        expect(el).toHaveStyle({ bottom: '100px' });
    });

    it('triggers onClick on Enter key', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        const { container } = render(<BackTop onClick={onClick} />);
        const el = container.firstChild as HTMLElement;
        el.focus();
        await user.keyboard('{Enter}');
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
