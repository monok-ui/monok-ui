import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** The components of a style. Their text props have different names, everything else is the same. */
export interface ChatComponents {
  Composer: ComponentType<any>;
  Conversation: ComponentType<any>;
  Markdown: ComponentType<any>;
  Message: ComponentType<any>;
}

const file = (name: string, type: string, size = 3) => new File(['x'.repeat(size)], name, { type });
const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });
const picker = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type="file"]')!;

/** What both styles have to do the same, whatever they look like. */
export function describeChat({ Composer, Conversation, Markdown, Message }: ChatComponents): void {
  afterEach(() => void vi.restoreAllMocks());

  describe('Composer', () => {
    it('sends with Enter and starts empty again', async () => {
      const user = userEvent.setup();
      const onSend = vi.fn();
      render(<Composer onSend={onSend} />);
      await user.type(field(), 'Hello{Shift>}{Enter}{/Shift}there');
      expect(onSend).not.toHaveBeenCalled();
      await user.keyboard('{Enter}');
      expect(onSend.mock.calls).toEqual([[{ text: 'Hello\nthere', files: [] }]]);
      expect(field().value).toBe('');
    });

    it('leaves Enter to an input method that picks a word', () => {
      const onSend = vi.fn();
      render(<Composer defaultValue="ni hao" onSend={onSend} />);
      fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
      fireEvent.keyDown(field(), { key: 'Enter', keyCode: 229 });
      expect(onSend).not.toHaveBeenCalled();
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onSend).toHaveBeenCalledOnce();
    });

    it('sends nothing but spaces', async () => {
      const user = userEvent.setup();
      const onSend = vi.fn();
      render(<Composer defaultValue={'  \n '} onSend={onSend} />);
      const send = screen.getByRole('button', { name: 'Send' });
      expect(send.getAttribute('aria-disabled')).toBe('true');
      await user.click(send);
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onSend).not.toHaveBeenCalled();
    });

    it('can send with Ctrl or Command and Enter instead', () => {
      const onSend = vi.fn();
      render(<Composer defaultValue="Hi" submitKey="mod-enter" onSend={onSend} />);
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onSend).not.toHaveBeenCalled();
      fireEvent.keyDown(field(), { key: 'Enter', ctrlKey: true });
      expect(onSend).toHaveBeenCalledOnce();
    });

    it('only asks when it is controlled', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const onSend = vi.fn();
      render(<Composer value="Fixed" onValueChange={onValueChange} onSend={onSend} />);
      await user.type(field(), '!');
      expect(onValueChange).toHaveBeenLastCalledWith('Fixed!');
      expect(field().value).toBe('Fixed');
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onSend).toHaveBeenCalledWith({ text: 'Fixed', files: [] });
      expect(onValueChange).toHaveBeenLastCalledWith('');
    });

    it('stops an answer, and keeps the next message until it has ended', async () => {
      const user = userEvent.setup();
      const onSend = vi.fn();
      const onStop = vi.fn();
      render(<Composer busy defaultValue="Next" onSend={onSend} onStop={onStop} />);
      fireEvent.keyDown(field(), { key: 'Enter' });
      expect(onSend).not.toHaveBeenCalled();
      expect(field().value).toBe('Next');
      await user.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).toHaveBeenCalledTimes(1);
      // Used up, so that a dialog around it stays open.
      expect(fireEvent.keyDown(field(), { key: 'Escape' })).toBe(false);
      expect(onStop).toHaveBeenCalledTimes(2);
    });

    it('does not stop the answer with the second half of a double click', () => {
      let now = 10_000;
      vi.spyOn(performance, 'now').mockImplementation(() => now);
      const onStop = vi.fn();
      const { rerender } = render(<Composer onStop={onStop} />);
      rerender(<Composer busy onStop={onStop} />);
      now += 120;
      fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).not.toHaveBeenCalled();
      now += 400;
      fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).toHaveBeenCalledOnce();
    });

    it('takes files, says which it turns away, and sends them without text', async () => {
      const onSend = vi.fn();
      const onFilesReject = vi.fn();
      const { container } = render(<Composer attachable accept="image/*,.pdf" maxFiles={2} maxFileSize={10} onSend={onSend} onFilesReject={onFilesReject} />);
      const good = file('a.png', 'image/png');
      const pdf = file('b.pdf', 'application/pdf');
      fireEvent.change(picker(container), { target: { files: [good, file('c.exe', 'application/x-msdownload'), file('big.png', 'image/png', 50), pdf, file('d.png', 'image/png')] } });
      expect(within(screen.getByRole('list', { name: 'Attached files' })).getAllByRole('listitem')).toHaveLength(2);
      expect(onFilesReject.mock.calls[0]![0]).toEqual([
        { name: 'c.exe', reason: 'type' },
        { name: 'big.png', reason: 'size' },
        { name: 'd.png', reason: 'count' },
      ]);
      expect(screen.getByText(/^c\.exe is a kind of file/)).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Remove b.pdf' }));
      expect(document.activeElement).toBe(field());
      expect(screen.queryByText(/^c\.exe/)).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSend).toHaveBeenCalledWith({ text: '', files: [good] });
      expect(screen.queryByRole('list', { name: 'Attached files' })).toBeNull();
    });

    it('takes files that are pasted or dropped', () => {
      const onFilesChange = vi.fn();
      render(<Composer attachable onFilesChange={onFilesChange} />);
      const first = file('a.png', 'image/png');
      const second = file('b.txt', 'text/plain');
      expect(fireEvent.paste(field(), { clipboardData: { files: [first], types: ['Files'], getData: () => '' } })).toBe(false);
      fireEvent.dragEnter(field(), { dataTransfer: { types: ['Files'], files: [] } });
      expect(screen.getByText('Drop files here')).toBeTruthy();
      expect(fireEvent.drop(field(), { dataTransfer: { types: ['Files'], files: [second] } })).toBe(false);
      expect(screen.queryByText('Drop files here')).toBeNull();
      expect(onFilesChange.mock.calls).toEqual([[[first]], [[first, second]]]);
    });

    it('does not let a dropped file replace the page when it takes none', () => {
      const onFilesChange = vi.fn();
      render(<Composer onFilesChange={onFilesChange} />);
      expect(screen.queryByRole('button', { name: 'Attach files' })).toBeNull();
      expect(fireEvent.drop(field(), { dataTransfer: { types: ['Files'], files: [file('a.png', 'image/png')] } })).toBe(false);
      expect(onFilesChange).not.toHaveBeenCalled();
      // Text is the business of the field.
      expect(fireEvent.drop(field(), { dataTransfer: { types: ['text/plain'], files: [] } })).toBe(true);
    });

    it('hands its field to a ref and its other props to the root', () => {
      const ref = { current: null as HTMLTextAreaElement | null };
      const onDrop = vi.fn();
      const { container } = render(<Composer ref={ref} id="composer" className="own" onDrop={onDrop} placeholder="Ask" />);
      expect(ref.current).toBe(field());
      expect(ref.current!.placeholder).toBe('Ask');
      expect(container.querySelector('#composer')!.classList.contains('own')).toBe(true);
      fireEvent.drop(field(), { dataTransfer: { types: ['Files'], files: [] } });
      expect(onDrop).toHaveBeenCalledOnce();
    });
  });

  describe('Message', () => {
    it('can be edited, and gives the focus back', async () => {
      const user = userEvent.setup();
      const onEdit = vi.fn();
      render(<Message from="user" onEdit={onEdit}>First</Message>);
      await user.click(within(screen.getByRole('article', { name: 'You' })).getByRole('button', { name: 'Edit' }));
      const editor = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Edit message' });
      expect(document.activeElement).toBe(editor);
      expect(editor.value).toBe('First');
      await user.keyboard(' more{Enter}');
      expect(onEdit.mock.calls).toEqual([['First more']]);
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Edit' }));
    });

    it('stays as it was after Escape, or when nothing changed', async () => {
      const user = userEvent.setup();
      const onEdit = vi.fn();
      render(<Message from="user" text="First" onEdit={onEdit}><b>First</b></Message>);
      await user.click(screen.getByRole('button', { name: 'Edit' }));
      await user.keyboard('x');
      expect(fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' })).toBe(false);
      expect(screen.queryByRole('textbox')).toBeNull();
      await user.click(screen.getByRole('button', { name: 'Edit' }));
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onEdit).not.toHaveBeenCalled();
    });

    it('says that an answer is on its way, or went wrong', async () => {
      const user = userEvent.setup();
      const onRetry = vi.fn();
      const { rerender } = render(<Message from="assistant" pending />);
      const answer = screen.getByRole('article', { name: 'Assistant' });
      expect(answer.getAttribute('aria-busy')).toBe('true');
      expect(screen.getByRole('status').textContent).toBe('Writing an answer');
      rerender(<Message from="assistant" error onRetry={onRetry}>Half of</Message>);
      expect(screen.queryByText('Writing an answer')).toBeNull();
      expect(screen.getByText('Half of')).toBeTruthy();
      expect(screen.getByRole('alert').textContent).toContain('The answer could not be finished.');
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      expect(onRetry).toHaveBeenCalledOnce();
      rerender(<Message from="assistant" error="No connection">Half of</Message>);
      expect(screen.getByRole('alert').textContent).toBe('No connection');
    });
  });

  describe('Markdown', () => {
    it('links out safely and points at sources', () => {
      const sources = [
        { id: '1', title: 'Tides', url: 'https://example.com/tides' },
        { id: '2', title: 'Notes' },
        { id: '3', title: 'Trap', url: 'javascript:alert(1)' },
      ];
      render(<Markdown text="[Site](https://example.com) [part](#part) a [1] b [2] c [3] d [4]" sources={sources} />);
      const site = screen.getByRole('link', { name: 'Site' });
      expect([site.getAttribute('href'), site.getAttribute('target'), site.getAttribute('rel')]).toEqual(['https://example.com', '_blank', 'noopener noreferrer']);
      expect(screen.getByRole('link', { name: 'part' }).hasAttribute('target')).toBe(false);
      expect(screen.getByRole('link', { name: 'Source 1: Tides' }).getAttribute('href')).toBe('https://example.com/tides');
      expect(screen.getByRole('img', { name: 'Source 2: Notes' })).toBeTruthy();
      expect(screen.getByRole('img', { name: 'Source 3: Trap' })).toBeTruthy();
      expect(screen.getAllByRole('link')).toHaveLength(3);
      expect(screen.getByText(/d \[4\]/)).toBeTruthy();
    });

    it('loads no picture unless it is told to', () => {
      const text = '![A beach](https://example.com/p.png?secret=1)';
      const { container, rerender } = render(<Markdown text={text} />);
      expect(container.querySelector('img')).toBeNull();
      expect(screen.getByRole('link', { name: 'A beach' })).toBeTruthy();
      rerender(<Markdown text={text} images />);
      expect(screen.getByRole('img', { name: 'A beach' }).getAttribute('referrerpolicy')).toBe('no-referrer');
    });

    it('fits its headings into the page and reads out tasks and tables', () => {
      const { rerender } = render(<Markdown text={'# One\n\n## Two\n\n- [x] a\n- [ ] b\n\n| h |\n| --- |\n| c |'} />);
      expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('One');
      expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Two');
      expect(screen.getByLabelText('Done')).toBeTruthy();
      expect(screen.getByLabelText('Not done')).toBeTruthy();
      expect(screen.getByRole('region', { name: 'Table' }).tabIndex).toBe(0);
      rerender(<Markdown text="###### Six" headingLevel={5} />);
      expect(screen.getByRole('heading', { level: 6 }).textContent).toBe('Six');
    });

    it('draws what is finished only once while the rest grows', () => {
      const renderCode = vi.fn(({ text }: { text: string }) => <figure>{text}</figure>);
      const start = '```mermaid\na-->b\n```\n\nOne\n\nTwo';
      const { rerender } = render(<Markdown streaming text={start} renderCode={renderCode} />);
      expect(screen.getByRole('figure').textContent).toBe('a-->b');
      expect(renderCode.mock.calls[0]![0]).toEqual({ text: 'a-->b', language: 'mermaid', complete: true });
      const drawn = renderCode.mock.calls.length;
      for (const more of [' and', ' and **three', ' and **three**']) rerender(<Markdown streaming text={start + more} renderCode={renderCode} />);
      expect(renderCode).toHaveBeenCalledTimes(drawn);
      expect(screen.getByText('three').tagName).toBe('STRONG');
    });

    it('copies code, and says when that failed', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
      render(<Markdown text={'```\nlet a\n```'} />);
      await act(async () => void fireEvent.click(screen.getByRole('button', { name: /^Copy/ })));
      expect(writeText).toHaveBeenCalledWith('let a');
      writeText.mockRejectedValue(new Error('no'));
      await act(async () => void fireEvent.click(screen.getByRole('button', { name: /cop/i })));
      expect(screen.getByRole('button', { name: /could not/i })).toBeTruthy();
    });
  });

  describe('Conversation', () => {
    it('is a log that the keyboard can scroll, with its footer next to it', () => {
      const ref = { current: null as HTMLDivElement | null };
      const { rerender } = render(<Conversation ref={ref} busy footer={<Composer />}><Message from="user">Hi</Message></Conversation>);
      const log = screen.getByRole('log', { name: 'Conversation' });
      expect(ref.current).toBe(log);
      expect(log.tabIndex).toBe(0);
      expect(log.getAttribute('aria-busy')).toBe('true');
      expect(log.contains(field())).toBe(false);
      // At the end there is nowhere to go.
      expect(screen.queryByRole('button', { name: 'Go to the latest message' })).toBeNull();
      rerender(<Conversation ref={ref} footer={<Composer />} />);
      expect(log.hasAttribute('aria-busy')).toBe(false);
    });
  });

  it('renders on a server', () => {
    const html = renderToString(
      <Conversation footer={<Composer attachable defaultFiles={[file('a.png', 'image/png')]} />}>
        <Message from="user" onEdit={() => {}}>Question</Message>
        <Message from="assistant" pending><Markdown streaming text={'**Answer**\n\n```ts\nlet a'} /></Message>
      </Conversation>
    );
    for (const part of ['Question', '<strong>Answer</strong>', 'let a', 'a.png']) expect(html).toContain(part);
  });
}
