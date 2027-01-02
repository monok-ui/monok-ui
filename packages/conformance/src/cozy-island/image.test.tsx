import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { setup } from './utils';
import { Image } from '@monok-ui/cozy-island/react/image';

describe('Image', () => {
    it('releases scroll lock immediately when disabling preview while open and does not reopen automatically when re-enabled', async () => {
        const user = setup();
        document.body.style.overflow = 'auto';
        const { rerender } = render(<Image src="photo.png" alt="Album" />);
        await user.click(screen.getByRole('button'));
        expect(document.body.style.overflow).toBe('hidden');
        rerender(<Image src="photo.png" alt="Album" preview={false} />);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.body.style.overflow).toBe('auto');
        rerender(<Image src="photo.png" alt="Album" />);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    // clear body.overflow in beforeEach instead of afterEach: RTL automatic cleanup (unmount)
    // restores overflow to the value saved before locking, and it runs after afterEach - clearing in afterEach gets overwritten.
    beforeEach(() => {
        document.body.style.overflow = '';
    });

    it('renders img and forwards src / alt', () => {
        render(<Image src="photo.png" alt="Island view" />);
        const img = screen.getByRole('img', { name: 'Island view' });
        expect(img).toHaveAttribute('src', 'photo.png');
    });

    it('default frame class name (border radius and border come from stylesheet)', () => {
        const { container } = render(<Image src="photo.png" alt="x" />);
        const frame = container.firstChild as HTMLElement;
        expect(frame).toHaveClass('mk-island-image');
    });

    it('applies width / height', () => {
        const { container } = render(<Image src="photo.png" alt="x" width={200} height={120} />);
        const frame = container.firstChild as HTMLElement;
        expect(frame).toHaveStyle({ width: '200px', height: '120px' });
    });

    it('applies corresponding palette class name for color (when not white, bordered only)', () => {
        const { container } = render(<Image src="photo.png" alt="x" color="app-pink" variant="bordered" />);
        expect(container.firstChild).toHaveClass('mk-island-image-app-pink');
        // default type does not apply palette background
        const { container: def } = render(<Image src="photo.png" alt="x" color="app-pink" variant="default" />);
        expect(def.firstChild).not.toHaveClass('mk-island-image-app-pink');
    });

    it('does not add palette class when color is omitted or color=white (white by default)', () => {
        const { container } = render(<Image src="photo.png" alt="x" />);
        expect(container.firstChild).not.toHaveClass('mk-island-image-app-pink');
        expect(container.firstChild).not.toHaveClass('mk-island-image-default');
        const { container: white } = render(<Image src="photo.png" alt="x" color="white" />);
        expect(white.firstChild).not.toHaveClass('mk-island-image-default');
    });

    it('applies cream class when color=default (bordered only)', () => {
        const { container } = render(<Image src="photo.png" alt="x" color="default" variant="bordered" />);
        expect(container.firstChild).toHaveClass('mk-island-image-default');
        const { container: def } = render(<Image src="photo.png" alt="x" color="default" variant="default" />);
        expect(def.firstChild).not.toHaveClass('mk-island-image-default');
    });

    it('stamp variant applies perforated edge class without palette background', () => {
        const { container } = render(<Image src="photo.png" alt="x" variant="stamp" color="app-pink" />);
        expect(container.firstChild).toHaveClass('mk-island-image-variant-stamp');
        expect(container.firstChild).not.toHaveClass('mk-island-image-app-pink');
        expect(container.firstChild).not.toHaveClass('mk-island-image-variant-default');
    });

    it('maps lazy to native loading="lazy"', () => {
        render(<Image src="photo.png" alt="x" lazy />);
        expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
    });

    it('applies loaded class after onLoad fires', () => {
        const onLoad = vi.fn();
        const { container } = render(<Image src="photo.png" alt="x" onLoad={onLoad} />);
        fireEvent.load(screen.getByRole('img'));
        expect(onLoad).toHaveBeenCalledTimes(1);
        expect(container.firstChild).toHaveClass('mk-island-image-loaded');
    });

    it('onError: shows error placeholder when loading fails', () => {
        const onError = vi.fn();
        const { container } = render(<Image src="broken.png" alt="Broken picture" onError={onError} />);
        fireEvent.error(screen.getByRole('img'));
        expect(onError).toHaveBeenCalledTimes(1);
        expect(container.firstChild).toHaveClass('mk-island-image-error');
        expect(screen.getByText('Image could not be loaded')).toBeInTheDocument();
        expect(container.firstChild).toHaveAttribute('aria-label', 'Broken picture');
    });

    it('applies className and style', () => {
        const { container } = render(<Image src="photo.png" alt="x" className="my-img" style={{ margin: 4 }} />);
        expect(container.firstChild).toHaveClass('my-img');
        expect(container.firstChild).toHaveStyle({ margin: '4px' });
    });

    it('preview is enabled by default: can click to preview without passing preview', async () => {
        const user = setup();
        render(<Image src="photo.png" alt="Default preview" />);
        await user.click(screen.getByRole('button', { name: /Default preview/ }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('preview: clicking image opens full-size preview', async () => {
        const user = setup();
        render(<Image src="photo.png" alt="Preview picture" preview />);
        await user.click(screen.getByRole('button', { name: /Preview picture/ }));
        expect(screen.getByRole('dialog', { name: /View image: Preview picture/ })).toBeInTheDocument();
    });

    it('preview: clicking close button closes preview', async () => {
        const user = setup();
        render(<Image src="photo.png" alt="Preview picture" preview />);
        await user.click(screen.getByRole('button', { name: /Preview picture/ }));
        await user.click(screen.getByRole('button', { name: 'Close preview' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('preview: pressing ESC closes preview', async () => {
        const user = setup();
        render(<Image src="photo.png" alt="Preview picture" preview />);
        await user.click(screen.getByRole('button', { name: /Preview picture/ }));
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('preview: pins close button to top-right of viewport instead of over the image when large image fills screen', async () => {
        const user = setup();
        // jsdom has no layout so offsetWidth is always 0 - mock prototype getter to simulate a large image nearly filling the viewport
        const originalWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
            configurable: true,
            get: () => 900,
        });
        const originalInner = window.innerWidth;
        Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1000 });
        try {
            render(<Image src="photo.png" alt="Preview picture" preview />);
            await user.click(screen.getByRole('button', { name: /Preview picture/ }));
            expect(screen.getByRole('button', { name: 'Close preview' })).toHaveClass('mk-island-image-close-btn-corner');
        } finally {
            if (originalWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalWidth);
            else Reflect.deleteProperty(HTMLElement.prototype, 'offsetWidth');
            Object.defineProperty(window, 'innerWidth', {
                configurable: true,
                writable: true,
                value: originalInner,
            });
        }
    });

    it('preview: keeps close button on image when large image does not fill screen', async () => {
        const user = setup();
        const originalWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
            configurable: true,
            get: () => 300,
        });
        const originalInner = window.innerWidth;
        Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1000 });
        try {
            render(<Image src="photo.png" alt="Preview picture" preview />);
            await user.click(screen.getByRole('button', { name: /Preview picture/ }));
            expect(screen.getByRole('button', { name: 'Close preview' })).not.toHaveClass('mk-island-image-close-btn-corner');
        } finally {
            if (originalWidth) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalWidth);
            else Reflect.deleteProperty(HTMLElement.prototype, 'offsetWidth');
            Object.defineProperty(window, 'innerWidth', {
                configurable: true,
                writable: true,
                value: originalInner,
            });
        }
    });

    it('preview: clicking blank mask area closes preview', async () => {
        const user = setup();
        render(<Image src="photo.png" alt="Preview picture" preview />);
        await user.click(screen.getByRole('button', { name: /Preview picture/ }));
        await user.click(screen.getByRole('dialog').parentElement as HTMLElement);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('preview: locks background scroll when open and restores it on close', async () => {
        const user = setup();
        document.body.style.overflow = 'scroll';
        render(<Image src="photo.png" alt="Preview picture" preview />);
        await user.click(screen.getByRole('button', { name: /Preview picture/ }));
        expect(document.body.style.overflow).toBe('hidden');
        await user.click(screen.getByRole('button', { name: 'Close preview' }));
        expect(document.body.style.overflow).toBe('scroll');
    });

    it('preview: does not render preview button when image fails to load', () => {
        render(<Image src="broken.png" alt="Broken picture" preview />);
        fireEvent.error(screen.getByRole('img'));
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByText('Image could not be loaded')).toBeInTheDocument();
    });

    it('shows a picture that was there before React started', () => {
        const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
        const width = vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(320);
        const { container } = render(<Image src="a.png" alt="A" />);
        expect(container.querySelector('.mk-island-image')).toHaveClass('mk-island-image-loaded');
        complete.mockRestore();
        width.mockRestore();
    });
});
