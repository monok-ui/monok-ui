import { createStoreMachine, type Machine } from '../kernel.js';

export type StreamingPhase = 'idle' | 'streaming' | 'complete' | 'aborted';

export interface StreamingBufferProps {
  /** When `true` (e.g. `prefers-reduced-motion: reduce`), `PUSH` flushes immediately without stepping. */
  reducedMotion?: boolean;
  /** Number of characters revealed per `TICK` when not in reduced-motion mode (default `4`). */
  charsPerTick?: number;
}

export interface StreamingBufferSnapshot {
  phase: StreamingPhase;
  renderedText: string;
  bufferedLength: number;
  isComplete: boolean;
  isStreaming: boolean;
}

export type StreamingBufferEvent =
  | { type: 'START' }
  | { type: 'PUSH'; chunk: string }
  | { type: 'TICK'; count?: number }
  | { type: 'FLUSH' }
  | { type: 'COMPLETE' }
  | { type: 'ABORT' }
  | { type: 'RESET' };

export type StreamingBufferMachine = Machine<
  StreamingBufferSnapshot,
  StreamingBufferEvent,
  StreamingBufferProps
>;

interface StreamInternalState {
  phase: StreamingPhase;
  fullText: string;
  revealedLength: number;
}

function safeChars(raw?: number): number {
  return raw !== undefined && Number.isFinite(raw) ? Math.max(1, Math.floor(raw)) : 4;
}

/**
 * Pure zero-DOM AI streaming text buffer with reduced-motion instant flush,
 * token coalescing, and deterministic tick progression across Web, RN, and Mini-Programs.
 */
export function createStreamingBufferMachine(
  initialProps: StreamingBufferProps = {}
): StreamingBufferMachine {
  const project = (state: StreamInternalState): StreamingBufferSnapshot => ({
    phase: state.phase,
    renderedText: state.fullText.substring(0, state.revealedLength),
    bufferedLength: Math.max(0, state.fullText.length - state.revealedLength),
    isComplete: state.phase === 'complete' && state.revealedLength >= state.fullText.length,
    isStreaming: state.phase === 'streaming',
  });

  return createStoreMachine<
    StreamInternalState,
    StreamingBufferEvent,
    StreamingBufferProps,
    StreamingBufferSnapshot
  >({
    initialProps,
    initialState: { phase: 'idle', fullText: '', revealedLength: 0 },
    projectSnapshot: project,
    reduce(state, event, props) {
      if (event.type === 'START') {
        return { phase: 'streaming', fullText: '', revealedLength: 0 };
      }
      if (event.type === 'RESET') {
        return { phase: 'idle', fullText: '', revealedLength: 0 };
      }
      if (event.type === 'ABORT') {
        if (state.phase === 'complete' || state.phase === 'aborted') return state;
        return { ...state, phase: 'aborted' };
      }
      if (event.type === 'PUSH') {
        if (state.phase === 'aborted' || state.phase === 'complete') return state;
        if (!event.chunk) return state;
        const fullText = state.fullText + event.chunk;
        const revealedLength = props.reducedMotion ? fullText.length : state.revealedLength;
        return { phase: 'streaming', fullText, revealedLength };
      }
      if (event.type === 'TICK') {
        if (state.revealedLength >= state.fullText.length) return state;
        const step = safeChars(event.count ?? props.charsPerTick);
        return {
          ...state,
          revealedLength: Math.min(state.fullText.length, state.revealedLength + step),
        };
      }
      if (event.type === 'FLUSH') {
        if (state.revealedLength >= state.fullText.length) return state;
        return { ...state, revealedLength: state.fullText.length };
      }
      if (event.type === 'COMPLETE') {
        return {
          phase: 'complete',
          fullText: state.fullText,
          revealedLength: state.fullText.length,
        };
      }
      return state;
    },
  });
}
