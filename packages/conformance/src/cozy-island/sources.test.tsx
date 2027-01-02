import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Sources } from '@monok-ui/cozy-island/react/sources';
import { setup } from './utils';

describe('Sources', () => {
    it('renders nothing when sources is empty', () => {
        const { container } = render(<Sources sources={[]} />);
        expect(container.innerHTML).toBe('');
    });

    it('toggles open and closed uncontrolled, wired with aria-controls', async () => {
        const user = setup();
        const onOpenChange = vi.fn();
        render(
            <Sources
                sources={[
                    { id: '1', title: 'Island Guide', url: 'https://www.example.com/guide', description: 'A helpful guide.' },
                    { id: '2', url: 'https://docs.example.org/api' },
                ]}
                onOpenChange={onOpenChange}
            />
        );

        const trigger = screen.getByRole('button', { name: '2 sources' });
        const panelId = trigger.getAttribute('aria-controls');
        expect(panelId).toBeTruthy();
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        await user.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(onOpenChange).toHaveBeenCalledWith(true);

        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(2);
        expect(links[0]).toHaveAttribute('href', 'https://www.example.com/guide');
        expect(links[0]).toHaveAttribute('target', '_blank');
        expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
        expect(links[0]).toHaveTextContent('Island Guide');
        expect(links[0]).toHaveTextContent('example.com');
        expect(links[0]).toHaveTextContent('A helpful guide.');
        expect(links[1]).toHaveTextContent('docs.example.org');
    });

    it('uses singular label for one source and supports controlled open state', async () => {
        const user = setup();
        const onOpenChange = vi.fn();
        const { rerender } = render(
            <Sources
                sources={[{ id: '1', title: 'Only One' }]}
                open={false}
                onOpenChange={onOpenChange}
            />
        );

        const trigger = screen.getByRole('button', { name: '1 source' });
        await user.click(trigger);
        expect(onOpenChange).toHaveBeenCalledWith(true);
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        rerender(
            <Sources
                sources={[{ id: '1', title: 'Only One' }]}
                open={true}
                onOpenChange={onOpenChange}
            />
        );
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByText('Only One')).toBeInTheDocument();
    });

    it('drops unsafe URLs without rendering a link or exposing the unsafe text', () => {
        render(
            <Sources
                defaultOpen
                sources={[
                    { id: '1', title: 'Bad Link', url: 'javascript:alert(1)' },
                    { id: '2', url: 'data:text/html,hi' },
                ]}
            />
        );

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        expect(screen.getByText('Bad Link')).toBeInTheDocument();
        expect(screen.queryByText(/javascript:/)).not.toBeInTheDocument();
        expect(screen.queryByText(/data:text/)).not.toBeInTheDocument();
    });

    it('shows custom icon instead of number, custom title, and no third-party images', () => {
        const { container } = render(
            <Sources
                defaultOpen
                title="References"
                className="extra"
                data-testid="sources"
                sources={[{ id: '1', title: 'Docs', url: 'https://example.com', icon: <span data-testid="custom-icon">S</span> }]}
            />
        );

        expect(screen.getByTestId('sources')).toHaveClass('mk-island', 'mk-island-sources', 'extra');
        expect(screen.getByRole('button', { name: 'References' })).toBeInTheDocument();
        expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
        expect(container.querySelector('img')).not.toBeInTheDocument();
    });

    it('renders on the server with renderToString', () => {
        const html = renderToString(
            <Sources defaultOpen sources={[{ id: '1', title: 'SSR Source', url: 'https://example.com' }]} />
        );
        expect(html).toContain('1 source');
        expect(html).toContain('SSR Source');
    });
});
