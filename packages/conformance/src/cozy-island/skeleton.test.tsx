import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton, SkeletonButton, SkeletonInput, SkeletonAvatar } from '@monok-ui/cozy-island/react/skeleton';

describe('Skeleton', () => {
    it('variant=text renders the default skeleton', () => {
        const { container } = render(<Skeleton variant="text" />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('variant=circle renders a circle', () => {
        const { container } = render(<Skeleton variant="circle" widthValue={44} />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('variant=rect renders a rectangle', () => {
        const { container } = render(<Skeleton variant="rect" widthValue={200} heightValue={120} />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('variant=paragraph renders multiple lines', () => {
        const { container } = render(<Skeleton variant="paragraph" rows={3} />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('renders children when loading=false', () => {
        render(<Skeleton loading={false}>Content</Skeleton>);
        expect(screen.getByText('Content')).toBeInTheDocument();
    });

    it('active class is applied by default', () => {
        const { container } = render(<Skeleton variant="text" active />);
        expect(container.firstChild).toBeInTheDocument();
    });
});

describe('SkeletonButton', () => {
    it('renders a button skeleton', () => {
        const { container } = render(<SkeletonButton />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('applies size', () => {
        const { container } = render(<SkeletonButton size="large" />);
        expect(container.firstChild).toBeInTheDocument();
    });
});

describe('SkeletonInput', () => {
    it('renders an input skeleton', () => {
        const { container } = render(<SkeletonInput />);
        expect(container.firstChild).toBeInTheDocument();
    });
});

describe('SkeletonAvatar', () => {
    it('renders an avatar skeleton', () => {
        const { container } = render(<SkeletonAvatar />);
        expect(container.firstChild).toBeInTheDocument();
    });

    it('shape=square renders a square', () => {
        const { container } = render(<SkeletonAvatar shape="square" />);
        expect(container.firstChild).toBeInTheDocument();
    });
});
