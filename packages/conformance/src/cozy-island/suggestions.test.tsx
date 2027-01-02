import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Suggestions } from '@monok-ui/cozy-island/react/suggestions';
import { setup } from './utils';

describe('Suggestions', () => {
    it('renders a named list with one button per entry and calls onSelect with value or label', async () => {
        const user = setup();
        const onSelect = vi.fn();
        render(
            <Suggestions
                items={[
                    'Summarize this',
                    { label: 'Short', value: 'Write a short summary', description: 'Two lines max' },
                ]}
                onSelect={onSelect}
            />
        );

        const list = screen.getByRole('list', { name: 'Suggestions' });
        expect(list).toBeInTheDocument();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);

        await user.click(screen.getByRole('button', { name: 'Summarize this' }));
        expect(onSelect).toHaveBeenLastCalledWith('Summarize this');

        await user.click(screen.getByRole('button', { name: /Short/ }));
        expect(onSelect).toHaveBeenLastCalledWith('Write a short summary');
        expect(screen.getByText('Two lines max')).toBeInTheDocument();
    });

    it('rests all buttons with aria-disabled when disabled and ignores clicks and keyboard activation', async () => {
        const user = setup();
        const onSelect = vi.fn();
        render(<Suggestions disabled items={['One', 'Two']} onSelect={onSelect} />);

        const buttons = screen.getAllByRole('button');
        expect(buttons[0]).toHaveAttribute('aria-disabled', 'true');
        expect(buttons[1]).toHaveAttribute('aria-disabled', 'true');

        await user.click(buttons[0]!);
        await user.tab();
        await user.keyboard('{Enter}');
        expect(onSelect).not.toHaveBeenCalled();
    });

    it('supports list layout, custom messages, custom aria-label, and root props', () => {
        render(
            <Suggestions
                layout="list"
                items={[{ label: 'Next step', icon: <span data-testid="item-icon">*</span> }]}
                onSelect={() => {}}
                messages={{ suggestions: 'Ideas' }}
                className="extra"
                data-testid="suggestions"
            />
        );

        expect(screen.getByTestId('suggestions')).toHaveClass('mk-island', 'mk-island-suggestions', 'mk-island-suggestions-list', 'extra');
        expect(screen.getByRole('list', { name: 'Ideas' })).toBeInTheDocument();
        expect(screen.getByTestId('item-icon')).toBeInTheDocument();
        // Arrow icon is present in list layout.
        expect(screen.getByRole('button', { name: /Next step/ }).querySelector('svg')).toBeInTheDocument();
    });

    it('renders on the server with renderToString', () => {
        const html = renderToString(<Suggestions items={['Ask more']} onSelect={() => {}} />);
        expect(html).toContain('Suggestions');
        expect(html).toContain('Ask more');
    });
});
