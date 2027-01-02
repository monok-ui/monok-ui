import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { setup } from './utils';
import { Button } from '@monok-ui/cozy-island/react/button';

describe('Button', () => {
    it('renders children text', () => {
        render(<Button>OK</Button>);
        expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument();
    });

    it('applies type / size / state classes', () => {
        render(
            <Button type="primary" size="large" danger ghost block loading>
                OK
            </Button>
        );
        const btn = screen.getByRole('button');
        expect(btn).toHaveClass('mk-island-button-primary');
        expect(btn).toHaveClass('mk-island-button-large');
        expect(btn).toHaveClass('mk-island-button-danger');
        expect(btn).toHaveClass('mk-island-button-ghost');
        expect(btn).toHaveClass('mk-island-button-block');
        expect(btn).toHaveClass('mk-island-button-loading');
    });

    it('htmlType defaults to button and can be changed to submit', () => {
        const { rerender } = render(<Button>x</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
        rerender(<Button htmlType="submit">x</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });

    it('disabled disables the button and blocks click callback', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                x
            </Button>
        );
        const btn = screen.getByRole('button');
        expect(btn).toBeDisabled();
        await user.click(btn);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('triggers onClick on click', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>x</Button>);
        await user.click(screen.getByRole('button'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders icon when not loading and hides icon when loading', () => {
        const { rerender } = render(<Button icon={<i data-testid="ic" />}>x</Button>);
        expect(screen.getByTestId('ic')).toBeInTheDocument();
        rerender(
            <Button icon={<i data-testid="ic" />} loading>
                x
            </Button>
        );
        expect(screen.queryByTestId('ic')).not.toBeInTheDocument();
    });

    it('renders spinning Donut icon when loading', () => {
        const { container, rerender } = render(<Button>x</Button>);
        expect(container.querySelector(`.mk-island-button-loading-icon`)).toBeNull();
        rerender(<Button loading>x</Button>);
        expect(container.querySelector(`.mk-island-button-loading-icon`)).toBeInTheDocument();
    });

    // ---------- additional tests ----------

    it('does not render btn-icon span when there is no icon', () => {
        const { container } = render(<Button>x</Button>);
        expect(container.querySelector(`.mk-island-button-icon`)).toBeNull();
    });

    it('renders only the button container when children are empty', () => {
        const { container } = render(<Button />);
        const btn = container.querySelector('button');
        expect(btn).toBeInTheDocument();
        expect(btn?.textContent).toBe('');
    });

    it('renders children and icon together (order: icon first)', () => {
        const { container } = render(
            <Button icon={<i data-testid="ic" />}>
                <span data-testid="txt">label</span>
            </Button>
        );
        const btn = container.querySelector('button')!;
        expect(btn.children[0]!.contains(screen.getByTestId('ic'))).toBe(true);
        expect(btn.children[1]!.contains(screen.getByTestId('txt'))).toBe(true);
    });

    it('htmlType=reset renders native reset type', () => {
        render(<Button htmlType="reset">x</Button>);
        expect(screen.getByRole('button')).toHaveAttribute('type', 'reset');
    });

    it('all type values (primary / default / dashed / text / link)', () => {
        const types: Array<'primary' | 'default' | 'dashed' | 'text' | 'link'> = [
            'primary',
            'default',
            'dashed',
            'text',
            'link',
        ];
        for (const t of types) {
            const { unmount } = render(<Button type={t}>x</Button>);
            expect(screen.getByRole('button')).toHaveClass(`mk-island-button-${t}`);
            unmount();
        }
    });

    it('all size values (small / middle / large)', () => {
        const sizes: Array<'small' | 'middle' | 'large'> = ['small', 'middle', 'large'];
        for (const s of sizes) {
            const { unmount } = render(<Button size={s}>x</Button>);
            expect(screen.getByRole('button')).toHaveClass(`mk-island-button-${s}`);
            unmount();
        }
    });

    it('applies danger / ghost / block / loading individually', () => {
        const { rerender } = render(<Button danger>x</Button>);
        expect(screen.getByRole('button')).toHaveClass('mk-island-button-danger');
        rerender(<Button ghost>x</Button>);
        expect(screen.getByRole('button')).toHaveClass('mk-island-button-ghost');
        rerender(<Button block>x</Button>);
        expect(screen.getByRole('button')).toHaveClass('mk-island-button-block');
        rerender(<Button loading>x</Button>);
        expect(screen.getByRole('button')).toHaveClass('mk-island-button-loading');
    });

    it('triggers onClick on Enter key', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>x</Button>);
        screen.getByRole('button').focus();
        await user.keyboard('{Enter}');
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('triggers onClick on Space key', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>x</Button>);
        screen.getByRole('button').focus();
        await user.keyboard(' ');
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('disabled prevents Enter key from triggering onClick', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                x
            </Button>
        );
        screen.getByRole('button').focus();
        await user.keyboard('{Enter}');
        expect(onClick).not.toHaveBeenCalled();
    });

    it('blocks click, keyboard activation, and submit while loading, and allows submit again afterwards', async () => {
        const user = setup();
        const onClick = vi.fn();
        const onSubmit = vi.fn((e) => e.preventDefault());
        const view = (loading: boolean) => (
            <form onSubmit={onSubmit}>
                <Button loading={loading} htmlType="submit" onClick={onClick}>
                    Submit
                </Button>
            </form>
        );
        const { rerender } = render(view(false));
        const button = screen.getByRole('button');
        button.focus();
        rerender(view(true));
        await user.keyboard('{Enter} ');
        button.click();
        expect(button).toBeDisabled();
        expect(onClick).not.toHaveBeenCalled();
        expect(onSubmit).not.toHaveBeenCalled();
        rerender(view(false));
        await user.click(button);
        expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('forwards className / style / data-* to the native button', () => {
        render(
            <Button className="custom" style={{ padding: 10 }} data-testid="b" aria-label="go">
                x
            </Button>
        );
        const btn = screen.getByTestId('b');
        expect(btn).toHaveClass('custom');
        expect(btn).toHaveStyle({ padding: '10px' });
        expect(btn).toHaveAttribute('aria-label', 'go');
    });

    it('onClick receives native MouseEvent argument', async () => {
        const user = setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>x</Button>);
        await user.click(screen.getByRole('button'));
        expect(onClick.mock.calls[0]![0]).toBeInstanceOf(Object);
        expect(onClick.mock.calls[0]![0].type).toBe('click');
    });

    // a11y contract: button must have an accessible name (no argument = only asserts an accessible name exists, not its exact text)
    it('button text serves as the accessible name (toHaveAccessibleName without argument)', () => {
        render(<Button>Save</Button>);
        const btn = screen.getByRole('button', { name: 'Save' });
        // passing no argument only asserts "has an accessible name", without checking the exact value
        expect(btn).toHaveAccessibleName();
    });
});
