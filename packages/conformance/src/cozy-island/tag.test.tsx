import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { Tag } from '@monok-ui/cozy-island/react/tag';

describe('Tag', () => {
    describe('rendering', () => {
        it('renders children text by default', () => {
            render(<Tag>hello</Tag>);
            expect(screen.getByText('hello')).toBeInTheDocument();
        });

        it('applies base tag classes and medium/soft size by default', () => {
            const { container } = render(<Tag>x</Tag>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('mk-island-tag');
            expect(root).toHaveClass('mk-island-tag-size-medium');
            expect(root).toHaveClass('mk-island-tag-variant-soft');
        });

        it('supports className and style', () => {
            const { container } = render(
                <Tag className="x" style={{ marginLeft: 4 }}>
                    t
                </Tag>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('x');
            expect(root).toHaveStyle({ marginLeft: '4px' });
        });
    });

    describe('size', () => {
        it('applies corresponding class for size=small', () => {
            const { container } = render(<Tag size="small">x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-size-small');
        });

        it('size=large applies the matching class', () => {
            const { container } = render(<Tag size="large">x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-size-large');
        });
    });

    describe('variant', () => {
        it('variant=outlined applies the matching class', () => {
            const { container } = render(<Tag variant="outlined">x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-variant-outlined');
        });

        it('variant=dashed applies the matching class', () => {
            const { container } = render(<Tag variant="dashed">x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-variant-dashed');
        });

        it('variant=soft applies the matching class', () => {
            const { container } = render(<Tag variant="soft">x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-variant-soft');
        });
    });

    describe('color', () => {
        it('color=default does not apply any color class', () => {
            const { container } = render(<Tag color="default">x</Tag>);
            const root = container.firstChild as HTMLElement;
            expect(root.className).not.toMatch(/color-/);
        });

        it('color=app-pink + solid applies the color-app-pink-solid class', () => {
            const { container } = render(
                <Tag color="app-pink" variant="solid">
                    x
                </Tag>
            );
            expect(container.firstChild).toHaveClass('mk-island-tag-color-app-pink-solid');
        });

        it('color=purple + outlined applies the color-purple-outlined class', () => {
            const { container } = render(
                <Tag color="purple" variant="outlined">
                    x
                </Tag>
            );
            expect(container.firstChild).toHaveClass('mk-island-tag-color-purple-outlined');
        });

        it('color=app-blue + dashed applies the color-app-blue-dashed class', () => {
            const { container } = render(
                <Tag color="app-blue" variant="dashed">
                    x
                </Tag>
            );
            expect(container.firstChild).toHaveClass('mk-island-tag-color-app-blue-dashed');
        });

        it('color=app-pink + soft applies the color-app-pink-soft class', () => {
            const { container } = render(
                <Tag color="app-pink" variant="soft">
                    x
                </Tag>
            );
            expect(container.firstChild).toHaveClass('mk-island-tag-color-app-pink-soft');
        });

        it('color=app-green + soft applies the color-app-green-soft class', () => {
            const { container } = render(
                <Tag color="app-green" variant="soft">
                    x
                </Tag>
            );
            expect(container.firstChild).toHaveClass('mk-island-tag-color-app-green-soft');
        });
    });

    describe('closable', () => {
        it('closable=true renders a close button', () => {
            render(<Tag closable>x</Tag>);
            const btn = screen.getByRole('button', { name: 'Close' });
            expect(btn).toBeInTheDocument();
            // jest-dom v6: close button has explicit role + accessible name via aria-label
            expect(btn).toHaveRole('button');
            expect(btn).toHaveAccessibleName('Close');
        });

        it('clicking the close button fires onClose', () => {
            const onClose = vi.fn();
            render(
                <Tag closable onClose={onClose}>
                    x
                </Tag>
            );
            fireEvent.click(screen.getByRole('button', { name: 'Close' }));
            expect(onClose).toHaveBeenCalledTimes(1);
        });

        it('clicking the close button when disabled does not fire onClose', () => {
            const onClose = vi.fn();
            render(
                <Tag closable disabled onClose={onClose}>
                    x
                </Tag>
            );
            const btn = screen.getByRole('button', { name: 'Close' });
            expect(btn).toBeDisabled();
            fireEvent.click(btn);
            expect(onClose).not.toHaveBeenCalled();
        });
    });

    describe('clickable', () => {
        it('renders as role=button and is clickable when onClick is provided', () => {
            const onClick = vi.fn();
            render(<Tag onClick={onClick}>x</Tag>);
            const tag = screen.getByRole('button');
            expect(tag).toHaveClass('mk-island-tag-is-clickable');
            // jest-dom v6: explicit role check + text content as accessible name
            expect(tag).toHaveRole('button');
            expect(tag).toHaveAccessibleName('x');
            fireEvent.click(tag);
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it('does not respond to onClick when disabled', () => {
            const onClick = vi.fn();
            const { container } = render(
                <Tag disabled onClick={onClick}>
                    x
                </Tag>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('mk-island-tag-is-disabled');
            fireEvent.click(root);
            expect(onClick).not.toHaveBeenCalled();
        });

        it('triggers onClick on Enter key', () => {
            const onClick = vi.fn();
            render(<Tag onClick={onClick}>x</Tag>);
            const tag = screen.getByRole('button');
            fireEvent.keyDown(tag, { key: 'Enter' });
            expect(onClick).toHaveBeenCalledTimes(1);
        });

        it('does not render as button when onClick is not provided', () => {
            const { container } = render(<Tag>x</Tag>);
            const root = container.firstChild as HTMLElement;
            expect(root.getAttribute('role')).toBeNull();
        });
    });

    describe('disabled', () => {
        it('applies the is-disabled class', () => {
            const { container } = render(<Tag disabled>x</Tag>);
            expect(container.firstChild).toHaveClass('mk-island-tag-is-disabled');
        });
    });

    describe('event isolation', () => {
        it('clicking the close button does not bubble to trigger onClick', () => {
            const onClick = vi.fn();
            const onClose = vi.fn();
            render(
                <Tag closable onClose={onClose} onClick={onClick}>
                    x
                </Tag>
            );
            fireEvent.click(screen.getByRole('button', { name: 'Close' }));
            expect(onClose).toHaveBeenCalledTimes(1);
            expect(onClick).not.toHaveBeenCalled();
        });
    });
});
