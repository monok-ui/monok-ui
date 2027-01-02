import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge, BadgeColor } from '@monok-ui/cozy-island/react/badge';

const queryIndicator = (container: HTMLElement) => container.querySelector('sup') as HTMLElement | null;

describe('Badge', () => {
    describe('rendering', () => {
        it('renders count number', () => {
            render(<Badge count={5} />);
            expect(screen.getByText('5')).toBeInTheDocument();
        });

        it('wraps children and overlays the badge', () => {
            const { container } = render(
                <Badge count={5}>
                    <span>Avatar</span>
                </Badge>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('mk-island-badge');
            expect(root).not.toHaveClass('mk-island-badge-standalone');
            expect(screen.getByText('Avatar')).toBeInTheDocument();
            expect(screen.getByText('5')).toBeInTheDocument();
        });

        it('applies medium size and app-red color by default', () => {
            const { container } = render(<Badge count={5} />);
            const sup = queryIndicator(container) as HTMLElement;
            expect(sup).toHaveClass('mk-island-badge-size-medium');
            expect(sup).toHaveClass('mk-island-badge-color-app-red');
        });

        it('renders as a sup element to attach to the top-right corner of the wrapped element', () => {
            const { container } = render(<Badge count={5} />);
            expect(container.querySelector('sup')).toBeInTheDocument();
        });

        it('supports className and style', () => {
            const { container } = render(<Badge count={1} className="x" style={{ marginLeft: 4 }} />);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('x');
            expect(root).toHaveStyle({ marginLeft: '4px' });
        });

        it('forwards native attributes', () => {
            const { container } = render(<Badge count={1} aria-label="Unread messages" />);
            expect(container.firstChild).toHaveAttribute('aria-label', 'Unread messages');
        });
    });

    describe('count visibility', () => {
        it('does not render badge when count is not provided', () => {
            const { container } = render(
                <Badge>
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toBeNull();
        });

        it('hidden by default when count is 0', () => {
            const { container } = render(<Badge count={0} />);
            expect(queryIndicator(container)).toBeNull();
        });

        it('shown when count is 0 and showZero is true', () => {
            render(<Badge count={0} showZero />);
            expect(screen.getByText('0')).toBeInTheDocument();
        });

        it('treats string "0" as zero as well', () => {
            const { container } = render(<Badge count="0" />);
            expect(queryIndicator(container)).toBeNull();
        });

        it('does not render badge for empty string count', () => {
            const { container } = render(
                <Badge count="">
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toBeNull();
        });

        it('does not render badge for whitespace-only string count', () => {
            const { container } = render(
                <Badge count="   ">
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toBeNull();
        });

        it('still shows small dot for empty string count in dot mode', () => {
            const { container } = render(
                <Badge count="" dot>
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toHaveClass('mk-island-badge-dot');
        });

        it('supports ReactNode as count', () => {
            render(
                <Badge count={<span data-testid="icon">icon</span>}>
                    <span>Avatar</span>
                </Badge>
            );
            expect(screen.getByTestId('icon')).toBeInTheDocument();
        });

        it('native title shows the real value', () => {
            const { container } = render(<Badge count={1000} />);
            expect(queryIndicator(container)).toHaveAttribute('title', '1000');
        });

        it('prefers explicitly passed title', () => {
            const { container } = render(<Badge count={1000} title="1000 unread" />);
            expect(queryIndicator(container)).toHaveAttribute('title', '1000 unread');
        });
    });

    describe('overflowCount', () => {
        it('displays 99+ when exceeding 99 by default', () => {
            render(<Badge count={100} />);
            expect(screen.getByText('99+')).toBeInTheDocument();
        });

        it('does not cap when count equals 99', () => {
            render(<Badge count={99} />);
            expect(screen.getByText('99')).toBeInTheDocument();
        });

        it('custom overflowCount', () => {
            render(<Badge count={99} overflowCount={10} />);
            expect(screen.getByText('10+')).toBeInTheDocument();
        });

        it('numeric strings participate in overflow capping', () => {
            render(<Badge count="1000" overflowCount={999} />);
            expect(screen.getByText('999+')).toBeInTheDocument();
        });

        it('renders ReactNode content as-is without capping', () => {
            render(<Badge count={<span data-testid="icon">icon</span>} overflowCount={1} />);
            expect(screen.getByTestId('icon')).toBeInTheDocument();
        });
    });

    describe('dot', () => {
        it('dot renders only a small dot and no number', () => {
            const { container } = render(
                <Badge count={5} dot>
                    <span>Avatar</span>
                </Badge>
            );
            const sup = queryIndicator(container) as HTMLElement;
            expect(sup).toHaveClass('mk-island-badge-dot');
            expect(sup).toBeEmptyDOMElement();
        });

        it('dot displays even when count is not provided', () => {
            const { container } = render(
                <Badge dot>
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toHaveClass('mk-island-badge-dot');
        });

        it('dot hides when count is 0', () => {
            const { container } = render(
                <Badge dot count={0}>
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).toBeNull();
        });

        it('does not set title when dot is true', () => {
            const { container } = render(
                <Badge dot count={5}>
                    <span>Avatar</span>
                </Badge>
            );
            expect(queryIndicator(container)).not.toHaveAttribute('title');
        });
    });

    describe('size', () => {
        it('applies corresponding class for size=small', () => {
            const { container } = render(<Badge count={5} size="small" />);
            expect(queryIndicator(container)).toHaveClass('mk-island-badge-size-small');
        });

        it('applies corresponding class for size=medium', () => {
            const { container } = render(<Badge count={5} size="medium" />);
            expect(queryIndicator(container)).toHaveClass('mk-island-badge-size-medium');
        });
    });

    describe('color', () => {
        const COLORS: BadgeColor[] = [
            'app-red',
            'app-pink',
            'app-orange',
            'app-yellow',
            'app-teal',
            'app-green',
            'app-blue',
            'purple',
            'lime-green',
            'yellow-green',
            'brown',
            'warm-peach-pink',
        ];

        it.each(COLORS)('applies corresponding class for color=%s', (color) => {
            const { container } = render(<Badge count={5} color={color} />);
            expect(queryIndicator(container)).toHaveClass(`mk-island-badge-color-${color}`);
        });
    });

    describe('standalone usage', () => {
        it('applies standalone class when children are not provided', () => {
            const { container } = render(<Badge count={11} />);
            expect(container.firstChild).toHaveClass('mk-island-badge-standalone');
        });

        it('does not apply standalone class when children are provided', () => {
            const { container } = render(
                <Badge count={11}>
                    <span>Avatar</span>
                </Badge>
            );
            expect(container.firstChild).not.toHaveClass('mk-island-badge-standalone');
        });
    });
});
