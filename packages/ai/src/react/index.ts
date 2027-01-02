'use client';

import { useMachine } from '@monok-ui/adapters/react';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefCallback } from 'react';
import { copyText } from '../dom/clipboard.js';
import { createFollowScroll, type FollowScroll } from '../dom/follow-scroll.js';
import { createCodeHighlighter, plainLines, type CodeHighlighter, type CodeLine } from '../highlight.js';
import { createMarkdownStream, type MarkdownBlock, type MarkdownOptions, type MarkdownStream } from '../markdown.js';
import { createReasoningMachine, type ReasoningProps, type ReasoningSnapshot } from '../reasoning.js';

export * from './composer.js';

/** The blocks of a text that grows. Blocks that did not change are the same objects, so `memo` can skip them. */
export function useMarkdown(text: string, { streaming = false, transformUrl }: MarkdownOptions & { streaming?: boolean } = {}): readonly MarkdownBlock[] {
  const latest = useRef(transformUrl);
  latest.current = transformUrl;
  const stream = useRef<MarkdownStream | null>(null);
  stream.current ??= createMarkdownStream({ transformUrl: (url, kind) => (latest.current ? latest.current(url, kind) : url) });
  return stream.current.update(text, { streaming });
}

/** The lines of a code, in colors as soon as its language is loaded. */
export function useHighlight(code: string, language: string): readonly CodeLine[] {
  const [loaded, setLoaded] = useState<{ language: string; highlighter: CodeHighlighter | null } | null>(null);
  useEffect(() => {
    let current = true;
    void createCodeHighlighter(language).then((highlighter) => {
      if (current) setLoaded({ language, highlighter });
    });
    return () => {
      current = false;
    };
  }, [language]);
  const highlighter = loaded?.language === language ? loaded.highlighter : null;
  return highlighter ? highlighter.update(code) : plainLines(code);
}

export type CopyState = 'idle' | 'copied' | 'failed';

/** Copies text and tells for two seconds how it went. */
export function useCopy(onCopy?: (text: string) => void): [CopyState, (text: string) => Promise<void>] {
  const [state, setState] = useState<CopyState>('idle');
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(onCopy);
  useEffect(() => {
    latest.current = onCopy;
  });
  useEffect(
    () => () => {
      run.current += 1;
      clearTimeout(timer.current);
    },
    []
  );
  const copy = useCallback(async (text: string) => {
    const own = (run.current += 1);
    const result = await copyText(text).then(
      () => 'copied' as const,
      () => 'failed' as const
    );
    if (own !== run.current) return;
    setState(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
    if (result === 'copied') latest.current?.(text);
  }, []);
  return [state, copy];
}

export function useReasoning(props: ReasoningProps): ReasoningSnapshot & { toggle: () => void } {
  const [snapshot, send] = useMachine(createReasoningMachine, props);
  const toggle = useCallback(() => send({ type: 'TOGGLE' }), [send]);
  return { ...snapshot, toggle };
}

export interface FollowScrollHandle {
  scrollerRef: RefCallback<HTMLElement>;
  contentRef: RefCallback<HTMLElement>;
  atEnd: boolean;
  scrollToEnd: (behavior?: 'smooth' | 'instant') => void;
  stop: () => void;
}

/**
 * Keeps a conversation at its end. Put `scrollerRef` on what scrolls and `contentRef` on the one element inside it.
 * `own` is a selector for the messages of the reader: a new one at the end is always scrolled to.
 */
export function useFollowScroll(own?: string): FollowScrollHandle {
  const [scroller, scrollerRef] = useState<HTMLElement | null>(null);
  const [content, contentRef] = useState<HTMLElement | null>(null);
  const [follow, setFollow] = useState<FollowScroll | null>(null);
  useEffect(() => {
    if (!scroller || !content) return;
    const next = createFollowScroll(scroller, content);
    setFollow(next);
    return () => {
      next.destroy();
      setFollow(null);
    };
  }, [scroller, content]);
  const subscribe = useCallback((listener: () => void) => follow?.subscribe(listener) ?? (() => {}), [follow]);
  const atEnd = useSyncExternalStore(subscribe, () => follow?.isAtEnd() ?? true, () => true);
  const scrollToEnd = useCallback((behavior?: 'smooth' | 'instant') => follow?.scrollToEnd(behavior), [follow]);
  const stop = useCallback(() => follow?.stop(), [follow]);
  const lastOwn = useRef<Element | null>(null);
  useEffect(() => {
    if (!own || !content) return;
    const last = Array.from(content.querySelectorAll(own)).at(-1) ?? null;
    const before = lastOwn.current;
    lastOwn.current = last;
    // Older messages that are loaded above leave the last one as it is.
    if (last && last !== before && before) follow?.scrollToEnd();
  });
  return { scrollerRef, contentRef, atEnd, scrollToEnd, stop };
}
