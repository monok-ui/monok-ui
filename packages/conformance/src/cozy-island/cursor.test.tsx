import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Cursor } from '@monok-ui/cozy-island/react/cursor';

describe('Cursor', () => {
    it('renders children and includes mk-island-cursor class', () => {
        const { container, getByTestId } = render(
            <Cursor>
                <span data-testid="child">child</span>
            </Cursor>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-cursor');
        expect(getByTestId('child')).toBeInTheDocument();
    });

    it('forceAll=true (default) applies mk-island-cursor--force', () => {
        const { container } = render(<Cursor>x</Cursor>);
        expect(container.firstChild).toHaveClass('mk-island-cursor--force');
    });

    it('forceAll=false applies mk-island-cursor--scoped', () => {
        const { container } = render(<Cursor forceAll={false}>x</Cursor>);
        expect(container.firstChild).toHaveClass('mk-island-cursor--scoped');
    });

    it('omitting type (default) does not add raindrop class', () => {
        const { container } = render(<Cursor>x</Cursor>);
        expect(container.firstChild).not.toHaveClass('mk-island-cursor--raindrop');
    });

    it('type="raindrop" applies mk-island-cursor--raindrop', () => {
        const { container } = render(<Cursor type="raindrop">x</Cursor>);
        expect(container.firstChild).toHaveClass('mk-island-cursor--raindrop');
        expect(container.firstChild).toHaveClass('mk-island-cursor--force');
    });

    it('type="raindrop" combined with forceAll=false', () => {
        const { container } = render(
            <Cursor type="raindrop" forceAll={false}>
                x
            </Cursor>
        );
        expect(container.firstChild).toHaveClass('mk-island-cursor--raindrop');
        expect(container.firstChild).toHaveClass('mk-island-cursor--scoped');
    });

    it('applies className and style', () => {
        const { container } = render(
            <Cursor className="extra" style={{ padding: 4 }}>
                x
            </Cursor>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('extra');
        expect(root).toHaveStyle({ padding: '4px' });
    });
});
