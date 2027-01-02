import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Footer } from '@monok-ui/cozy-island/react/footer';

const thisYear = new Date().getFullYear();

describe('Footer', () => {
    it('renders copyright bar by default (current year + default text)', () => {
        const { container } = render(<Footer />);
        const root = container.firstChild as HTMLElement;
        expect(root).toBeInTheDocument();
        expect(root).toHaveTextContent(`© ${thisYear} All Rights Reserved.`);
    });

    it('allows custom text', () => {
        const { container } = render(<Footer text="Pocket Projects Inc." />);
        expect(container.firstChild).toHaveTextContent(`© ${thisYear} Pocket Projects Inc.`);
    });

    it('year can be customized', () => {
        const { container } = render(<Footer text="Acme" year={2020} />);
        expect(container.firstChild).toHaveTextContent('© 2020 Acme');
    });

    it('default styles: color from theme, 12px, padding 16px 0, centered', () => {
        const { container } = render(<Footer />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveStyle({
            color: 'var(--mk-island-text-footer)',
            'font-size': '12px',
            padding: '16px 0',
        });
    });

    it('applies className and style', () => {
        const { container } = render(<Footer className="x" style={{ fontSize: 14 }} />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('x');
        expect(root).toHaveStyle({ fontSize: '14px' });
    });

    it('semantic footer element', () => {
        const { container } = render(<Footer />);
        expect(container.firstChild?.nodeName).toBe('FOOTER');
        expect(container.firstChild).toHaveClass('mk-island-footer');
    });
});
