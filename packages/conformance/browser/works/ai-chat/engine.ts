import { useCallback, useEffect, useRef, useState } from 'react';

/** A model that only pretends: it writes prepared answers piece by piece. */

export type ToolStatus = 'preparing' | 'approval' | 'running' | 'done' | 'error' | 'denied';

export interface Tool {
  name: string;
  status: ToolStatus;
  input?: unknown;
  output?: unknown;
  error?: string;
}

export interface Answer {
  reasoning?: { text: string; streaming: boolean };
  tool?: Tool;
  text: string;
  streaming: boolean;
  error?: string;
}

export interface Turn {
  id: string;
  from: 'user' | 'assistant';
  text: string;
  files?: File[];
  /** Answers to the same question. */
  versions: Answer[];
  shown: number;
}

export const SOURCES = [
  { id: '1', title: 'Tides and Water Levels', url: 'https://oceanservice.noaa.gov/education/tutorial_tides/', description: 'How the Moon and the Sun move the sea, and why most coasts have two high tides a day.' },
  { id: '2', title: 'Tide', url: 'https://en.wikipedia.org/wiki/Tide', description: 'Rise and fall of the sea level caused by gravity and the rotation of the Earth.' },
  { id: '3', title: 'Field notes, spring 2026', description: 'A file without an address.' },
];

export const SUGGESTIONS = ['Why are there two high tides a day?', 'Plan a walk on the beach for Saturday', 'Write a function that finds low tide'];

const THOUGHT = `The reader wants to know when to go. I need the **low tide** for Saturday, and the time of sunset.

1. Ask the tide service for the station.
2. Compare with daylight.

Low tide at 16:42 leaves about two hours on both sides.`;

const ANSWER = `Go on **Saturday at about 15:00**. Low tide is at 16:42, so the sand is widest for the next three hours [1].

## What to expect

| Time | Water | Good for |
| --- | ---: | --- |
| 15:00 | 0.9 m | Walking out |
| 16:42 | 0.3 m | Rock pools |
| 18:30 | 1.1 m | Heading back |

Three things to take along:

- Shoes that may get wet
- A *light* jacket, as the wind turns in the evening
- The \`tides\` command, if you like to check for yourself:

\`\`\`ts
// Finds the lowest water of a day.
export function lowTide(levels: Level[]): Level {
  return levels.reduce((low, next) => (next.height < low.height ? next : low));
}

const { time, height } = lowTide(await tides('Saturday'));
console.log(\`Low tide at \${time}, \${height} m\`);
\`\`\`

> Be back on the path by 19:00. The last stretch floods first [2].

Shall I put it in your calendar?`;

const SHORTER = `**Saturday, 15:00.** Low tide is at 16:42 and the path stays dry until 19:00 [1][3].`;

const params = new URLSearchParams(location.search);
/** `?pace=0` writes at once, for tests. */
const PACE = Number(params.get('pace') ?? 1);

export interface Chat {
  turns: Turn[];
  busy: boolean;
  send: (text: string, files?: File[]) => void;
  stop: () => void;
  again: (id: string) => void;
  edit: (id: string, text: string) => void;
  show: (id: string, version: number) => void;
  decide: (id: string, allowed: boolean) => void;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms * PACE);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Stopped', 'AbortError'));
    });
  });

export function useChat(initial: Turn[] = []): Chat {
  const [turns, setTurns] = useState(initial);
  const [busy, setBusy] = useState(false);
  const count = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const decision = useRef<((allowed: boolean) => void) | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const patch = (id: string, change: (answer: Answer) => Answer) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, versions: turn.versions.map((answer, i) => (i === turn.versions.length - 1 ? change(answer) : answer)) } : turn)));

  const write = async (id: string, question: string, version: number) => {
    const controller = new AbortController();
    abort.current = controller;
    const { signal } = controller;
    setBusy(true);
    const type = async (text: string, set: (part: string) => void) => {
      for (let end = 0; end < text.length; ) {
        end = Math.min(text.length, end + 2 + ((end * 7) % 6));
        set(text.slice(0, end));
        await sleep(24, signal);
      }
    };
    try {
      await sleep(600, signal);
      const full = /plan|walk|beach|tool/i.test(question) && version === 0;
      if (full) {
        await type(THOUGHT, (text) => patch(id, (answer) => ({ ...answer, reasoning: { text, streaming: true } })));
        patch(id, (answer) => ({ ...answer, reasoning: { text: THOUGHT, streaming: false } }));
        await sleep(300, signal);
        const tool = { name: 'get_tides', input: { station: 'North Beach', day: 'Saturday' } };
        patch(id, (answer) => ({ ...answer, tool: { ...tool, status: 'approval' } }));
        const allowed = await new Promise<boolean>((resolve, reject) => {
          decision.current = resolve;
          signal.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')));
        });
        if (allowed) {
          patch(id, (answer) => ({ ...answer, tool: { ...tool, status: 'running' } }));
          await sleep(1400, signal);
          patch(id, (answer) => ({ ...answer, tool: { ...tool, status: 'done', output: { low: { time: '16:42', height: 0.3 }, high: { time: '22:51', height: 3.9 } } } }));
        } else {
          patch(id, (answer) => ({ ...answer, tool: { ...tool, status: 'denied' } }));
        }
        await sleep(300, signal);
      }
      if (/fail|error/i.test(question) && version === 0) {
        await type(ANSWER.slice(0, 90), (text) => patch(id, (answer) => ({ ...answer, text })));
        patch(id, (answer) => ({ ...answer, streaming: false, error: 'The connection was lost.' }));
        return;
      }
      await type(version === 0 ? ANSWER : SHORTER, (text) => patch(id, (answer) => ({ ...answer, text })));
    } catch {
      patch(id, (answer) => ({
        ...answer,
        reasoning: answer.reasoning && { ...answer.reasoning, streaming: false },
        tool: answer.tool && /preparing|approval|running/.test(answer.tool.status) ? { ...answer.tool, status: 'denied' } : answer.tool,
      }));
    } finally {
      patch(id, (answer) => ({ ...answer, streaming: false }));
      if (abort.current === controller) {
        abort.current = null;
        setBusy(false);
      }
    }
  };

  const ask = (before: Turn[], text: string, files?: File[]) => {
    const user: Turn = { id: `u${(count.current += 1)}`, from: 'user', text, files, versions: [], shown: 0 };
    const answer: Turn = { id: `a${count.current}`, from: 'assistant', text: '', versions: [{ text: '', streaming: true }], shown: 0 };
    setTurns([...before, user, answer]);
    void write(answer.id, text, 0);
  };

  return {
    turns,
    busy,
    send: (text, files) => ask(turns, text, files),
    stop: useCallback(() => abort.current?.abort(), []),
    again: (id) => {
      const turn = turns.find((one) => one.id === id)!;
      const question = turns[turns.indexOf(turn) - 1]?.text ?? '';
      setTurns(turns.map((one) => (one.id === id ? { ...one, versions: [...one.versions, { text: '', streaming: true }], shown: one.versions.length } : one)));
      void write(id, question, turn.versions.length);
    },
    edit: (id, text) => {
      abort.current?.abort();
      ask(turns.slice(0, turns.findIndex((one) => one.id === id)), text);
    },
    show: (id, shown) => setTurns(turns.map((one) => (one.id === id ? { ...one, shown } : one))),
    decide: (_id, allowed) => decision.current?.(allowed),
  };
}

const done = (answer: Partial<Answer>): Answer => ({ text: '', streaming: false, ...answer });

/** `?scene=long` starts with a conversation that is finished. */
export const PREPARED: Turn[] = [
  { id: 'p1', from: 'user', text: 'Plan a walk on the beach for Saturday', versions: [], shown: 0 },
  {
    id: 'p2',
    from: 'assistant',
    text: '',
    shown: 0,
    versions: [
      done({
        text: ANSWER,
        reasoning: { text: THOUGHT, streaming: false },
        tool: { name: 'get_tides', status: 'done', input: { station: 'North Beach', day: 'Saturday' }, output: { low: { time: '16:42', height: 0.3 } } },
      }),
      done({ text: SHORTER }),
    ],
  },
  { id: 'p3', from: 'user', text: 'And on Sunday?\nI could also go in the morning.', versions: [], shown: 0 },
  { id: 'p4', from: 'assistant', text: '', shown: 0, versions: [done({ text: 'Sunday at 05:10 is', error: 'The connection was lost.' })] },
];
