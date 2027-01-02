import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from '@monok-ui/cozy-island/react/card';

describe('Card', () => {
    it('renders children', () => {
        render(
            <Card>
                <span data-testid="c">hi</span>
            </Card>
        );
        expect(screen.getByTestId('c')).toBeInTheDocument();
    });

    it('does not apply type/color/pattern classes by default', () => {
        const { container } = render(<Card>x</Card>);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-card');
        expect(root).not.toHaveClass('mk-island-card-dashed');
    });

    it('applies corresponding class for type=dashed', () => {
        const { container } = render(<Card type="dashed">x</Card>);
        expect(container.firstChild).toHaveClass('mk-island-card-dashed');
    });

    it('applies card-${color} when color is not default', () => {
        const { container } = render(<Card color="app-pink">x</Card>);
        expect(container.firstChild).toHaveClass('mk-island-card-app-pink');
    });

    it('applies pattern-${pattern} when pattern is not none', () => {
        const { container } = render(<Card pattern="purple">x</Card>);
        expect(container.firstChild).toHaveClass('mk-island-card-pattern-purple');
    });

    it('forwards native div attributes (onClick / className / style)', () => {
        const { container } = render(
            <Card className="extra" style={{ marginTop: 5 }} data-testid="root">
                x
            </Card>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('extra');
        expect(root).toHaveStyle({ marginTop: '5px' });
        expect(root).toHaveAttribute('data-testid', 'root');
    });

    // ---------- additional tests ----------

    it('explicitly does not apply card-dashed when type=default', () => {
        const { container } = render(<Card type="default">x</Card>);
        expect(container.firstChild).not.toHaveClass('mk-island-card-dashed');
    });

    it('explicitly does not apply any card-${color} class when color=default', () => {
        const { container } = render(<Card color="default">x</Card>);
        const root = container.firstChild as HTMLElement;
        expect(root).not.toHaveClass('mk-island-card-app-pink');
        expect(root).not.toHaveClass('mk-island-card-purple');
    });

    it('explicitly does not apply any pattern-${pattern} class when pattern=none', () => {
        const { container } = render(<Card pattern="none">x</Card>);
        const root = container.firstChild as HTMLElement;
        expect(root).not.toHaveClass('mk-island-card-pattern-app-pink');
        expect(root).not.toHaveClass('mk-island-card-pattern-default');
    });

    it('generates corresponding class for all 12 color values', () => {
        const colors = [
            'app-pink',
            'purple',
            'app-blue',
            'app-yellow',
            'app-orange',
            'app-teal',
            'app-green',
            'app-red',
            'lime-green',
            'yellow-green',
            'brown',
            'warm-peach-pink',
        ] as const;
        for (const c of colors) {
            const { container, unmount } = render(<Card color={c}>x</Card>);
            expect(container.firstChild).toHaveClass(`mk-island-card-${c}`);
            unmount();
        }
    });

    it('generates corresponding class for all 13 pattern values (excluding none)', () => {
        const patterns = [
            'default',
            'app-pink',
            'purple',
            'app-blue',
            'app-yellow',
            'app-orange',
            'app-teal',
            'app-green',
            'app-red',
            'lime-green',
            'yellow-green',
            'brown',
            'warm-peach-pink',
        ] as const;
        for (const p of patterns) {
            const { container, unmount } = render(<Card pattern={p}>x</Card>);
            expect(container.firstChild).toHaveClass(`mk-island-card-pattern-${p}`);
            unmount();
        }
    });

    it('applies corresponding classes together when type + color + pattern are combined', () => {
        const { container } = render(
            <Card type="dashed" color="app-pink" pattern="purple">
                x
            </Card>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-card-dashed');
        expect(root).toHaveClass('mk-island-card-app-pink');
        expect(root).toHaveClass('mk-island-card-pattern-purple');
    });

    it('renders root div normally when children is an empty string', () => {
        const { container } = render(<Card>{''}</Card>);
        const root = container.firstChild as HTMLElement;
        expect(root.tagName).toBe('DIV');
        expect(root).toHaveClass('mk-island-card');
    });

    it('accepts number / string / node as children', () => {
        const { rerender, container } = render(<Card>{42}</Card>);
        expect(container.firstChild?.textContent).toBe('42');
        rerender(<Card>plain text</Card>);
        expect(container.firstChild?.textContent).toBe('plain text');
        rerender(
            <Card>
                <em data-testid="e">em</em>
            </Card>
        );
        expect(screen.getByTestId('e')).toBeInTheDocument();
    });

    it('triggers onClick when Card is clicked', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        const { container } = render(<Card onClick={onClick}>x</Card>);
        await user.click(container.firstChild as HTMLElement);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('forwards aria-* / data-* attributes', () => {
        const { container } = render(
            <Card aria-label="card" data-testid="card-root" role="region">
                x
            </Card>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveAttribute('aria-label', 'card');
        expect(root).toHaveAttribute('data-testid', 'card-root');
        expect(root).toHaveAttribute('role', 'region');
        // jest-dom v6: explicit role and accessible name (from aria-label)
        expect(root).toHaveRole('region');
        expect(root).toHaveAccessibleName('card');
    });

    // ---------- hoverable prop (default false, opt-in) ----------

    it('does not apply card-hoverable class by default (hoverable omitted)', () => {
        const { container } = render(<Card>x</Card>);
        expect(container.firstChild).not.toHaveClass('mk-island-card-hoverable');
    });

    it('explicitly does not apply card-hoverable class when hoverable={false}', () => {
        const { container } = render(<Card hoverable={false}>x</Card>);
        expect(container.firstChild).not.toHaveClass('mk-island-card-hoverable');
    });

    it('applies card-hoverable class when hoverable={true}', () => {
        const { container } = render(<Card hoverable={true}>x</Card>);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-card-hoverable');
        expect(root).toHaveClass('mk-island-card');
    });

    it('hoverable combines freely with type / color / pattern', () => {
        const { container } = render(
            <Card type="dashed" color="app-pink" pattern="purple" hoverable>
                x
            </Card>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-card-hoverable');
        expect(root).toHaveClass('mk-island-card-dashed');
        expect(root).toHaveClass('mk-island-card-app-pink');
        expect(root).toHaveClass('mk-island-card-pattern-purple');
    });

    it('className forwarding still works and coexists with hoverable', () => {
        const { container } = render(
            <Card hoverable className="my-card" data-testid="h">
                x
            </Card>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('my-card');
        expect(root).toHaveClass('mk-island-card-hoverable');
    });
});
