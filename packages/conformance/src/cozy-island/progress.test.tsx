import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Progress } from '@monok-ui/cozy-island/react/progress';

describe('Progress', () => {
    describe('rendering', () => {
        it('renders with role=progressbar and clamps percent', () => {
            render(<Progress percent={-10} />);
            const bar = screen.getByRole('progressbar');
            expect(bar).toBeInTheDocument();
            expect(bar).toHaveAttribute('aria-valuemin', '0');
            expect(bar).toHaveAttribute('aria-valuemax', '100');
            // -10 should be clamped to 0
            expect(bar).toHaveAttribute('aria-valuenow', '0');
        });

        it('clamps percent above 100 down to 100', () => {
            render(<Progress percent={150} />);
            const bar = screen.getByRole('progressbar');
            expect(bar).toHaveAttribute('aria-valuenow', '100');
        });

        it('rounds non-integer percent for aria-valuenow', () => {
            render(<Progress percent={33.7} />);
            const bar = screen.getByRole('progressbar');
            expect(bar).toHaveAttribute('aria-valuenow', '34');
        });

        it('uses percent=0 as default safe value when given NaN', () => {
            render(<Progress percent={Number.NaN} />);
            const bar = screen.getByRole('progressbar');
            expect(bar).toHaveAttribute('aria-valuenow', '0');
        });

        it('forwards className and style', () => {
            const { container } = render(<Progress percent={50} className="custom-class" style={{ width: 320 }} />);
            const root = container.firstChild as HTMLElement;
            expect(root).toHaveClass('custom-class');
            expect(root).toHaveStyle({ width: '320px' });
        });

        it('forwards aria-label and aria-labelledby to progressbar role (a11y)', () => {
            const { rerender } = render(<Progress percent={50} aria-label="Task progress" />);
            const bar = screen.getByRole('progressbar');
            // jest-dom v6: explicit role pass-through check
            expect(bar).toHaveRole('progressbar');
            expect(bar).toHaveAttribute('aria-label', 'Task progress');
            rerender(<Progress percent={50} aria-labelledby="external-title-id" />);
            expect(screen.getByRole('progressbar')).toHaveAttribute('aria-labelledby', 'external-title-id');
        });
    });

    describe('info text', () => {
        it('default shows percent with % suffix', () => {
            render(<Progress percent={42} />);
            expect(screen.getByText('42%')).toBeInTheDocument();
        });

        it('showInfo=false hides percent text', () => {
            const { container } = render(<Progress percent={50} showInfo={false} />);
            expect(container.textContent).not.toMatch(/\d+%/);
        });

        it('infoFormat receives percent and renders custom node', () => {
            render(<Progress percent={7} infoFormat={(p) => `${Math.round(p)}/10`} />);
            expect(screen.getByText('7/10')).toBeInTheDocument();
        });
    });

    describe('size', () => {
        it('size=small applies size-small class to track', () => {
            const { container } = render(<Progress percent={50} size="small" />);
            expect(container.querySelector(`.mk-island-progress-size-small`)).toBeInTheDocument();
        });

        it('size=middle applies size-middle class to track (default)', () => {
            const { container } = render(<Progress percent={50} />);
            expect(container.querySelector(`.mk-island-progress-size-middle`)).toBeInTheDocument();
        });

        it('size=large applies size-large class to track', () => {
            const { container } = render(<Progress percent={50} size="large" />);
            expect(container.querySelector(`.mk-island-progress-size-large`)).toBeInTheDocument();
        });
    });

    describe('tone', () => {
        it('applies tone-yellow class to fill', () => {
            const { container } = render(<Progress percent={50} tone="yellow" />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toHaveClass('mk-island-progress-tone-yellow');
        });

        it('applies tone-green class to fill', () => {
            const { container } = render(<Progress percent={50} tone="green" />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toHaveClass('mk-island-progress-tone-green');
        });

        it('applies tone-brown class to fill', () => {
            const { container } = render(<Progress percent={50} tone="brown" />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toHaveClass('mk-island-progress-tone-brown');
        });

        it('applies tone-pink class to fill', () => {
            const { container } = render(<Progress percent={50} tone="pink" />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toHaveClass('mk-island-progress-tone-pink');
        });

        it('keeps the default gradient when tone is omitted or mint', () => {
            const { container, rerender } = render(<Progress percent={50} />);
            let fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl.className).not.toContain('mk-island-progress-tone-yellow');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-green');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-brown');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-pink');

            rerender(<Progress percent={50} tone="mint" />);
            fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl.className).not.toContain('mk-island-progress-tone-yellow');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-green');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-brown');
            expect(fillEl.className).not.toContain('mk-island-progress-tone-pink');
        });

        it('lets explicit color override a preset tone', () => {
            const { container } = render(<Progress percent={50} tone="yellow" color="#e59266" />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toHaveStyle({ backgroundColor: '#e59266' });
        });
    });

    describe('animation', () => {
        it('duration=0 applies noTransition class to fill', () => {
            const { container } = render(<Progress percent={50} duration={0} />);
            expect(container.querySelector(`.mk-island-progress-no-transition`)).toBeInTheDocument();
        });

        it('duration applies as transition-duration style on fill', () => {
            const { container } = render(<Progress percent={50} duration={1.2} />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toBeInTheDocument();
            expect(fillEl.style.transitionDuration).toBe('1.2s');
        });

        it('default fill carries the fill class (CSS-defined)', () => {
            const { container } = render(<Progress percent={50} />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl).toBeInTheDocument();
            expect(fillEl.className).toContain('mk-island-progress-fill');
        });
    });

    describe('fill width', () => {
        it('translates percent to fill width via inline style', () => {
            const { container } = render(<Progress percent={42} />);
            const fillEl = container.querySelector(`.mk-island-progress-fill`) as HTMLElement;
            expect(fillEl.style.width).toBe('42%');
        });
    });

    describe('info position (right)', () => {
        it('renders percent text after the track (right of the bar)', () => {
            const { container } = render(<Progress percent={50} />);
            const row = container.querySelector(`.mk-island-progress-row`) as HTMLElement;
            expect(row).toBeInTheDocument();
            const info = row.querySelector(`.mk-island-progress-right`) as HTMLElement;
            expect(info).toBeInTheDocument();
            expect(info.textContent).toBe('50%');
            // The track and the label are siblings inside the row
            const track = row.querySelector(`.mk-island-progress-track`);
            expect(track).toBeInTheDocument();
        });
    });
});
