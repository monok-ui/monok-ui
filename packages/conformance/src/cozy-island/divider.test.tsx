import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Divider } from '@monok-ui/cozy-island/react/divider';
import { FishIcon } from 'lucide-react';

describe('Divider', () => {
    it('default type=dashed-brown: applies only base divider class (dashed-brown comes from default background)', () => {
        const { container } = render(<Divider />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-divider');
    });

    it('supports thin line type', () => {
        const { container } = render(<Divider type="thin" />);
        expect(container.firstChild).toHaveClass('mk-island-divider-thin');
    });

    it('supports hairline 1px dashed type', () => {
        const { container } = render(<Divider type="hairline" />);
        expect(container.firstChild).toHaveClass('mk-island-divider-hairline');
    });

    it('supports wave-yellow wavy line type', () => {
        const { container } = render(<Divider type="wave-yellow" />);
        expect(container.firstChild).toHaveClass('mk-island-divider-wave-yellow');
    });

    it('supports squiggle wavy line type', () => {
        const { container } = render(<Divider type="squiggle" />);
        expect(container.firstChild).toHaveClass('mk-island-divider-squiggle');
    });

    it('applies className and style', () => {
        const { container } = render(<Divider className="x" style={{ width: 100 }} />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('x');
        expect(root).toHaveStyle({ width: '100px' });
    });

    it('renders icon-connected divider in icon mode', () => {
        // container width is 0 in jsdom; mock clientWidth so cycles > 1 and centered connector line appears
        const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
            configurable: true,
            get: () => 400,
        });
        const { container } = render(<Divider icon={<FishIcon size={24} />} />);
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('mk-island-divider-icon-divider');
        expect(root.querySelector('svg')).toBeTruthy();
        expect(container.querySelector(`.mk-island-divider-icon-line`)).toBeTruthy();
        if (original) Object.defineProperty(HTMLElement.prototype, 'clientWidth', original);
    });
});
