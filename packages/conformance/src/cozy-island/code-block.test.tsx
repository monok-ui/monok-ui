import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { setup } from './utils';
import { CodeBlock } from '@monok-ui/cozy-island/react/code-block';

describe('CodeBlock', () => {
    it('renders code content inside a pre element', () => {
        const code = "const a = 'hello';";
        const { container } = render(<CodeBlock code={code} />);
        const pre = container.querySelector('pre');
        expect(pre).toBeInTheDocument();
        expect(pre?.textContent).toContain('const');
        expect(pre?.textContent).toContain('hello');
    });

    it('applies className and style', () => {
        const { container } = render(
            <CodeBlock code="x" className="cb" style={{ borderRadius: 4, width: '50%', marginLeft: 12 }} />
        );
        const pre = container.querySelector('pre') as HTMLElement;
        expect(pre).toHaveClass('cb');
        expect(pre).toHaveStyle({ borderRadius: '4px' });
        expect(pre.parentElement).toHaveStyle({ width: '50%', marginLeft: '12px' });
        expect(pre).toHaveStyle({ width: '100%' });
    });

    it('produces multiple highlighted spans for code snippets', () => {
        const { container } = render(<CodeBlock code="function foo() { return 1; }" />);
        const pre = container.querySelector('pre')!;
        expect(pre.querySelectorAll('span').length).toBeGreaterThan(0);
    });

    it('recognizes block comments /* ... */', () => {
        const { container } = render(<CodeBlock code="/* block comment */ x" />);
        const pre = container.querySelector('pre')!;
        // at least one non-empty highlight span
        expect(pre.querySelectorAll('span[style*="color"]').length).toBeGreaterThan(0);
    });

    it('recognizes JSX tags <MyComp />', () => {
        const { container } = render(<CodeBlock code="<MyComp />" />);
        const pre = container.querySelector('pre')!;
        expect(pre.textContent).toContain('MyComp');
    });

    it('highlights shell install commands by command name and subcommand', () => {
        const { container } = render(<CodeBlock code={'npm install naive-icons\npnpm add naive-icons'} />);
        const pre = container.querySelector('pre')!;
        const colored = Array.from(pre.querySelectorAll('span[style*="color"]'));
        // command name (npm/pnpm) and subcommand (install/add) are highlighted separately
        expect(colored.length).toBeGreaterThanOrEqual(4);
        expect(pre.textContent).toContain('npm install naive-icons');
    });

    it('distinguishes command, subcommand, and repo name when displaying skills add standalone', () => {
        const code = 'skills add guokaigdg/animal-island-ui';
        const { container } = render(<CodeBlock code={code} />);
        expect(screen.getByText('skills')).toHaveStyle({ color: '#f0a870' });
        expect(screen.getByText('add')).toHaveStyle({ color: '#a8d4a0' });
        expect(screen.getByText('guokaigdg/animal-island-ui').style.color).toBe('var(--mk-island-code-text)');
        expect(container.querySelector('pre')?.textContent).toBe(code);
    });

    it('still highlights skills.map at line start as JSX', () => {
        render(<CodeBlock code="skills.map(skill => <Card />)" />);
        expect(screen.getByText('<Card')).toHaveStyle({ color: '#f0a870' });
    });

    it('renders shell comments as italic muted text', () => {
        const { container } = render(<CodeBlock code={'// install with npm\nnpm install some-package'} />);
        const pre = container.querySelector('pre')!;
        const comment = Array.from(pre.querySelectorAll('span[style*="color"]')).find((s) =>
            s.textContent?.includes('install with npm')
        );
        expect(comment).toBeTruthy();
        expect(comment?.getAttribute('style')).toContain('italic');
    });

    it('names its language and colors it once that is loaded', async () => {
        render(<CodeBlock language="python" code={'def tide():\n    return 3'} />);
        const pre = screen.getByRole('group', { name: 'python' });
        expect(pre.textContent).toBe('def tide():\n    return 3\n');
        await waitFor(() => expect(screen.getByText('def')).toHaveStyle({ color: '#d4a0e0' }));
    });

    it('does not crash on empty code', () => {
        const { container } = render(<CodeBlock code="" />);
        expect(container.querySelector('pre')).toBeInTheDocument();
    });

    it('allows copying code by default and shows success feedback', async () => {
        const user = setup();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
        const onCopy = vi.fn();
        render(<CodeBlock code="const island = true;" onCopy={onCopy} />);

        await user.click(screen.getByRole('button', { name: 'Copy code' }));
        expect(writeText).toHaveBeenCalledWith('const island = true;');
        expect(onCopy).toHaveBeenCalledWith('const island = true;');
        expect(screen.getByRole('button', { name: 'Code copied' })).toHaveTextContent('Copied');
    });

    it('shows feedback when copy fails', async () => {
        const user = setup();
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
        });
        render(<CodeBlock code="x" />);
        await user.click(screen.getByRole('button', { name: 'Copy code' }));
        await waitFor(() => expect(screen.getByRole('button', { name: 'Code could not be copied' })).toHaveTextContent('Copy failed'));
    });

    it('uses fallback copy method when Clipboard API is unavailable', async () => {
        const user = setup();
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
        const execCommand = vi.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
        render(<CodeBlock code="fallback" />);

        await user.click(screen.getByRole('button', { name: 'Copy code' }));
        expect(execCommand).toHaveBeenCalledWith('copy');
        expect(document.querySelector('textarea')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Code copied' })).toBeInTheDocument();
    });

    it('still cleans up temporary element when fallback copy throws', async () => {
        const user = setup();
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
        Object.defineProperty(document, 'execCommand', {
            configurable: true,
            value: vi.fn(() => {
                throw new Error('blocked');
            }),
        });
        render(<CodeBlock code="fallback" />);

        await user.click(screen.getByRole('button', { name: 'Copy code' }));
        expect(document.querySelector('textarea')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Code could not be copied' })).toBeInTheDocument();
    });

    it('hides copy button when copyable=false', () => {
        render(<CodeBlock code="x" copyable={false} />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
