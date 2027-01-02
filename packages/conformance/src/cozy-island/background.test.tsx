import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Background } from '@monok-ui/cozy-island/react/background';

describe('Background', () => {
    it('default type=default: applies base class and cream polka-dot class', () => {
        const { container } = render(<Background />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-background');
        expect(root).toHaveClass('mk-island-background-bg-default');
    });

    it('supports custom type=sprinkles', () => {
        const { container } = render(<Background type="sprinkles" />);
        expect(container.firstChild).toHaveClass('mk-island-background-bg-sprinkles');
    });

    it('supports type=grid (grid wallpaper)', () => {
        const { container } = render(<Background type="grid" />);
        expect(container.firstChild).toHaveClass('mk-island-background-bg-grid');
    });

    it('supports type=dots-dark-green (dark green polka dots) with dots-* background matching Card pattern series', () => {
        const { container } = render(<Background type="dots-dark-green" />);
        expect(container.firstChild).toHaveClass('mk-island-background-bg-dots-dark-green');
        const { container: color } = render(<Background type="dots-pink" />);
        expect(color.firstChild).toHaveClass('mk-island-background-bg-dots-pink');
    });

    it('supports type=dots-gray (light gray polka dots on white background)', () => {
        const { container } = render(<Background type="dots-gray" />);
        expect(container.firstChild).toHaveClass('mk-island-background-bg-dots-gray');
    });

    it('supports scene background images type=sweet-corner / coffee-break (injects backgroundImage)', () => {
        const { container } = render(<Background type="sweet-corner" />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-background-bg-sweet-corner');
        expect(root.style.backgroundImage).toMatch(/url\(.*sweet-corner(\.svg)?/);

        const { container: coffee } = render(<Background type="coffee-break" />);
        expect(coffee.firstChild).toHaveClass('mk-island-background-bg-coffee-break');
        expect((coffee.firstChild as HTMLElement).style.backgroundImage).toMatch(/url\(.*coffee-break(\.svg)?/);
    });

    it('renders children on top of the background', () => {
        render(
            <Background>
                <p>Island content</p>
            </Background>
        );
        expect(screen.getByText('Island content')).toBeInTheDocument();
    });

    it('applies className and style', () => {
        const { container } = render(<Background className="x" style={{ height: 100 }} />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('x');
        expect(root).toHaveStyle({ height: '100px' });
    });
});
