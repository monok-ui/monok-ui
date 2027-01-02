import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { composerAction, createReasoningMachine, formatToolValue, hostOf, isSubmitKey, stepBranch } from '@monok-ui/ai';
import { createFollowScroll, pastedFiles } from '@monok-ui/ai/dom';
import { createCodeHighlighter, plainLines } from '@monok-ui/ai/highlight';

describe('reasoning', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('opens while the model thinks, measures the time and closes afterwards', () => {
    const onOpenChange = vi.fn();
    const machine = createReasoningMachine({ streaming: true, onOpenChange });
    expect(machine.getSnapshot()).toEqual({ open: true, streaming: true, seconds: null });
    vi.advanceTimersByTime(4200);
    machine.patchProps({ streaming: false });
    expect(machine.getSnapshot()).toEqual({ open: true, streaming: false, seconds: 4 });
    vi.advanceTimersByTime(1000);
    expect(machine.getSnapshot().open).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('stays as the reader left it', () => {
    const machine = createReasoningMachine({ streaming: true });
    machine.send({ type: 'TOGGLE' });
    machine.send({ type: 'TOGGLE' });
    machine.patchProps({ streaming: false });
    vi.advanceTimersByTime(5000);
    expect(machine.getSnapshot().open).toBe(true);
  });

  it('does not close when it is opened in the time before it would', () => {
    const machine = createReasoningMachine({ streaming: true });
    machine.patchProps({ streaming: false });
    machine.send({ type: 'TOGGLE' });
    machine.send({ type: 'TOGGLE' });
    vi.advanceTimersByTime(5000);
    expect(machine.getSnapshot().open).toBe(true);
  });

  it('asks when it is controlled, and shows a given time', () => {
    const onOpenChange = vi.fn();
    const machine = createReasoningMachine({ open: false, duration: 12.4, onOpenChange });
    machine.send({ type: 'TOGGLE' });
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(machine.getSnapshot()).toEqual({ open: false, streaming: false, seconds: 12 });
  });
});

it('sends with the chosen key only', () => {
  const key = (over: object) => ({ key: 'Enter', shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, ...over });
  expect(isSubmitKey(key({}))).toBe(true);
  expect(isSubmitKey(key({ shiftKey: true }))).toBe(false);
  expect(isSubmitKey(key({}), 'mod-enter')).toBe(false);
  expect(isSubmitKey(key({ metaKey: true }), 'mod-enter')).toBe(true);
});

it('knows what the button of the composer does', () => {
  const state = { text: ' ', attachments: 0, busy: false, disabled: false };
  expect(composerAction(state, true)).toEqual({ type: 'send', enabled: false });
  expect(composerAction({ ...state, attachments: 1 }, true)).toEqual({ type: 'send', enabled: true });
  expect(composerAction({ ...state, text: 'hi', busy: true }, true)).toEqual({ type: 'stop', enabled: true });
  expect([stepBranch(0, 2, -1), stepBranch(0, 2, 1), stepBranch(1, 2, 1)]).toEqual([null, 1, null]);
});

it('writes any value of a tool as text', () => {
  const loop: Record<string, unknown> = { a: 1n };
  loop.self = loop;
  const twice = { x: 1 };
  expect(formatToolValue(loop)).toContain('[Circular]');
  expect(formatToolValue({ one: twice, two: twice })).not.toContain('[Circular]');
  expect(formatToolValue('text')).toBe('text');
  expect(formatToolValue(null)).toBe('null');
  expect(hostOf('https://www.example.com:80/a')).toBe('example.com');
});

describe('code', () => {
  it('colors code that grows as it colors finished code', async () => {
    const code = 'const a = `one\ntwo ${b}`;\n/* c\nd */ run(1)';
    const grown = (await createCodeHighlighter('ts'))!;
    for (let end = 1; end < code.length; end += 1) grown.update(code.slice(0, end));
    const lines = grown.update(code);
    expect(lines).toEqual((await createCodeHighlighter('typescript'))!.update(code));
    expect(lines.map((line) => line.map((token) => token.text).join('')).join('\n')).toBe(code);
    expect(lines[0]![0]).toEqual({ text: 'const', kind: 'keyword' });
    expect(lines[3]![0]!.kind).toBe('comment');
    expect(grown.update(`${code}\nx`)[0]).toBe(lines[0]);
  });

  it('gives none for a language it does not know', async () => {
    expect(await createCodeHighlighter('constructor')).toBeNull();
  });

  it('breaks a line once at the line end of Windows', async () => {
    const text = (lines: ReturnType<typeof plainLines>) => lines.map((line) => line.map((token) => token.text).join(''));
    const code = 'const a = 1;\r\n\r\nconst b = 2;';
    expect(text(plainLines(code))).toEqual(['const a = 1;', '', 'const b = 2;']);
    expect(text((await createCodeHighlighter('ts'))!.update(code))).toEqual(['const a = 1;', '', 'const b = 2;']);
  });
});

it('takes the text when a program pastes a picture of it as well', () => {
  const picture = new File(['x'], 'image.png', { type: 'image/png' });
  const data = (texts: Record<string, string>) => ({ files: [picture], getData: (type: string) => texts[type] ?? '' }) as unknown as DataTransfer;
  expect(pastedFiles(data({}))).toEqual([picture]);
  expect(pastedFiles(data({ 'text/plain': 'a', 'text/html': '<td>a</td>' }))).toEqual([]);
  expect(pastedFiles(data({ 'text/plain': 'a', 'text/html': '<img src="a">' }))).toEqual([picture]);
});

describe('following the end', () => {
  let resized: () => void;
  let frames: FrameRequestCallback[];
  let clock = 0;
  let box: { height: number; view: number; top: number };
  let scroller: HTMLElement;
  let follow: ReturnType<typeof createFollowScroll>;

  const run = (count: number) => {
    for (let i = 0; i < count && frames.length; i += 1) {
      clock += 1000 / 60;
      for (const callback of frames.splice(0)) callback(clock);
    }
  };
  const moveTo = (top: number) => {
    box.top = Math.min(Math.max(0, top), box.height - box.view);
    scroller.dispatchEvent(new Event('scroll'));
  };
  const grow = (by: number) => {
    box.height += by;
    box.top = Math.min(box.top, Math.max(0, box.height - box.view));
    resized();
  };

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => frames.push(callback));
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => void (frames = []));
    box = { height: 1000, view: 400, top: 0 };
    scroller = document.createElement('div');
    const content = scroller.appendChild(document.createElement('div'));
    Object.defineProperties(scroller, {
      scrollHeight: { get: () => box.height },
      clientHeight: { get: () => box.view },
      scrollTop: { get: () => box.top },
      scrollTo: { value: ({ top }: { top: number }) => moveTo(top) },
    });
    document.body.append(scroller);
    follow = createFollowScroll(scroller, content);
    resized();
  });
  afterEach(() => {
    follow.destroy();
    scroller.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts at the end and glides along as text is added', () => {
    expect(box.top).toBe(600);
    grow(200);
    run(3);
    expect(box.top).toBeGreaterThan(600);
    expect(box.top).toBeLessThan(800);
    run(200);
    expect(box.top).toBeGreaterThan(799);
    expect(follow.isAtEnd()).toBe(true);
  });

  it('keeps up when the computer draws only a few frames', () => {
    for (let i = 0; i < 20; i += 1) {
      grow(120);
      clock += 400;
      for (const callback of frames.splice(0)) callback(clock);
    }
    expect(box.height - box.view - box.top).toBeLessThan(125);
  });

  it('lets go when the reader scrolls up, and follows again near the end', () => {
    moveTo(300);
    grow(200);
    run(100);
    expect(box.top).toBe(300);
    expect(follow.isAtEnd()).toBe(false);
    moveTo(760);
    run(200);
    grow(100);
    run(200);
    expect(box.top).toBeGreaterThan(899);
  });

  it('lets go at the first turn of the wheel while it is moving', () => {
    grow(400);
    run(4);
    const at = box.top;
    scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: -4 }));
    run(100);
    expect(box.top).toBe(at);
  });

  it('keeps following when the content gets shorter', () => {
    grow(-300);
    scroller.dispatchEvent(new Event('scroll'));
    grow(500);
    run(300);
    expect(box.top).toBeGreaterThan(799);
  });
});
