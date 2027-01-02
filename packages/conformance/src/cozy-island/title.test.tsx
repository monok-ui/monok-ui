import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Title } from '@monok-ui/cozy-island/react/title';

describe('Title', () => {
    it('renders children text', () => {
        const { container } = render(<Title>Hello</Title>);
        expect(container.textContent).toContain('Hello');
    });

    it('default size=middle font size is 20px', () => {
        const { container } = render(<Title>X</Title>);
        const ribbon = container.querySelector(`.mk-island-title-ribbon`) as HTMLElement;
        expect(ribbon).toHaveStyle({ fontSize: '20px' });
    });

    it('default variant=ribbon renders a ribbon', () => {
        const { container } = render(<Title>X</Title>);
        expect(container.querySelector(`.mk-island-title-ribbon`)).toBeTruthy();
    });

    it('size=large font size is 28px', () => {
        const { container } = render(<Title size="large">X</Title>);
        const ribbon = container.querySelector(`.mk-island-title-ribbon`) as HTMLElement;
        expect(ribbon).toHaveStyle({ fontSize: '28px' });
    });

    it('applies color-${color} when color is not default', () => {
        const { container } = render(<Title color="app-pink">X</Title>);
        const ribbon = container.querySelector(`.mk-island-title-ribbon`) as HTMLElement;
        expect(ribbon).toHaveClass('mk-island-title-color-app-pink');
    });

    it('variant=layer renders a double-layer paper structure', () => {
        const { container } = render(<Title variant="layer">Layer</Title>);
        const layer = container.querySelector(`.mk-island-title-layer`) as HTMLElement;
        expect(layer).toBeTruthy();
        expect(layer).toHaveStyle({ fontSize: '20px' });
        expect(layer.querySelector(`.mk-island-title-layer-front`)).toBeTruthy();
        expect(container.textContent).toContain('Layer');
    });

    it('variant=layer applies color to the layer element', () => {
        const { container } = render(
            <Title variant="layer" color="app-pink">
                X
            </Title>
        );
        const layer = container.querySelector(`.mk-island-title-layer`) as HTMLElement;
        expect(layer).toHaveClass('mk-island-title-color-app-pink');
    });

    it('variant=tab renders a folded-corner note structure', () => {
        const { container } = render(<Title variant="tab">Tab</Title>);
        const tab = container.querySelector(`.mk-island-title-tab`) as HTMLElement;
        expect(tab).toBeTruthy();
        expect(tab).toHaveStyle({ fontSize: '20px' });
        expect(tab.querySelector(`.mk-island-title-tab-text`)).toBeTruthy();
        expect(container.textContent).toContain('Tab');
    });

    it('variant=tab applies color to the tab element', () => {
        const { container } = render(
            <Title variant="tab" color="lime-green">
                X
            </Title>
        );
        const tab = container.querySelector(`.mk-island-title-tab`) as HTMLElement;
        expect(tab).toHaveClass('mk-island-title-color-lime-green');
    });

    it('applies className and style to the root span', () => {
        const { container } = render(
            <Title className="my-t" style={{ marginLeft: 4 }}>
                X
            </Title>
        );
        const root = container.firstChild as HTMLElement;
        expect(root).toHaveClass('my-t');
        expect(root).toHaveStyle({ marginLeft: '4px' });
    });
});
