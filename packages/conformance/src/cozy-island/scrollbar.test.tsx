import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Scrollbar } from '@monok-ui/cozy-island/react/scrollbar';

describe('Scrollbar', () => {
    describe('rendering', () => {
        it('renders the scroll area and child content', () => {
            render(<Scrollbar>Content</Scrollbar>);
            expect(screen.getByText('Content')).toBeInTheDocument();
        });

        it('applies the vertical direction class by default', () => {
            const { container } = render(<Scrollbar>x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('mk-island-scrollbar');
            expect(root).toHaveClass('mk-island-scrollbar-vertical');
        });

        it('scroll area is focusable so arrow keys can scroll it', () => {
            const { container } = render(<Scrollbar>x</Scrollbar>);
            expect(container.firstChild).toHaveAttribute('tabindex', '0');
        });

        it('supports className and style', () => {
            const { container } = render(
                <Scrollbar className="x" style={{ marginLeft: 4 }}>
                    t
                </Scrollbar>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('x');
            expect(root).toHaveStyle({ marginLeft: '4px' });
        });
    });

    describe('direction', () => {
        it('direction=horizontal applies the matching class', () => {
            const { container } = render(<Scrollbar direction="horizontal">x</Scrollbar>);
            expect(container.firstChild).toHaveClass('mk-island-scrollbar-horizontal');
        });

        it('direction=both applies the matching class', () => {
            const { container } = render(<Scrollbar direction="both">x</Scrollbar>);
            expect(container.firstChild).toHaveClass('mk-island-scrollbar-both');
        });

        it('applies only one direction class', () => {
            const { container } = render(<Scrollbar direction="horizontal">x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).not.toHaveClass('mk-island-scrollbar-vertical');
            expect(root).not.toHaveClass('mk-island-scrollbar-both');
        });
    });

    describe('size', () => {
        it('size props pass through to style', () => {
            const { container } = render(
                <Scrollbar height={200} maxHeight={300} width={100} maxWidth={150}>
                    x
                </Scrollbar>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({ height: '200px', maxHeight: '300px', width: '100px', maxWidth: '150px' });
        });

        it('string sizes pass through as is', () => {
            const { container } = render(<Scrollbar height="50vh">x</Scrollbar>);
            expect(container.firstChild).toHaveStyle({ height: '50vh' });
        });
    });

    describe('appearance', () => {
        it('track is not shown by default', () => {
            const { container } = render(<Scrollbar>x</Scrollbar>);
            expect(container.firstChild).not.toHaveClass('mk-island-scrollbar-show-track');
        });

        it('showTrack applies the matching class', () => {
            const { container } = render(<Scrollbar showTrack>x</Scrollbar>);
            expect(container.firstChild).toHaveClass('mk-island-scrollbar-show-track');
        });

        it('thumbColor and thumbSize are written to CSS variables', () => {
            const { container } = render(
                <Scrollbar thumbColor="#123456" thumbSize={14}>
                    x
                </Scrollbar>
            );
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({
                '--mk-island-scrollbar-thumb': '#123456',
                '--mk-island-scrollbar-size': '14px',
            });
        });

        it('default thumb thickness is 8px (thinner than the classic system scrollbar)', () => {
            const { container } = render(<Scrollbar>x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({ '--mk-island-scrollbar-size': '8px' });
        });

        it('only passing thumbSize overrides the width', () => {
            const { container } = render(<Scrollbar thumbSize={16}>x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({ '--mk-island-scrollbar-size': '16px' });
        });

        it('thumbSize=0 hides the scrollbar and applies the hidden class', () => {
            const { container } = render(<Scrollbar thumbSize={0}>x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({ '--mk-island-scrollbar-size': '0px' });
            expect(root).toHaveClass('mk-island-scrollbar-hidden');
        });

        it('negative thumbSize is treated as 0 rather than falling back to the system scrollbar', () => {
            const { container, rerender } = render(<Scrollbar thumbSize={-5}>x</Scrollbar>);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveStyle({ '--mk-island-scrollbar-size': '0px' });
            expect(root).toHaveClass('mk-island-scrollbar-hidden');
            // does not linger after rerender
            rerender(<Scrollbar thumbSize={8}>x</Scrollbar>);
            expect(container.firstChild).not.toHaveClass('mk-island-scrollbar-hidden');
        });

        it('non-finite thumbSize falls back to the default value', () => {
            [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY].forEach((thumbSize) => {
                const { container } = render(<Scrollbar thumbSize={thumbSize}>x</Scrollbar>);
                const root = container.firstChild as HTMLElement;
                expect(root).toHaveStyle({ '--mk-island-scrollbar-size': '8px' });
                expect(root).not.toHaveClass('mk-island-scrollbar-hidden');
            });
        });

        it('default and positive thumbSize do not apply the hidden class', () => {
            const { container } = render(<Scrollbar>x</Scrollbar>);
            expect(container.firstChild).not.toHaveClass('mk-island-scrollbar-hidden');
        });
    });

    describe('ref', () => {
        it('forwards ref to the root scroll container', () => {
            const ref = createRef<HTMLDivElement>();
            const { container } = render(<Scrollbar ref={ref}>x</Scrollbar>);
            expect(ref.current).toBe(container.firstChild);
        });

        it('scrollTop can be read and written via ref without a function component ref warning', () => {
            const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
            const ref = createRef<HTMLDivElement>();
            render(<Scrollbar ref={ref}>x</Scrollbar>);
            expect(spy).not.toHaveBeenCalled();
            spy.mockRestore();

            expect(ref.current).not.toBeNull();
            if (!ref.current) return;
            ref.current.scrollTop = 12;
            expect(ref.current.scrollTop).toBe(12);
        });
    });
});
