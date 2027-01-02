/** `enter` sends with Enter. `mod-enter` sends with Ctrl or Command and Enter, and Enter starts a new line. */
export type SubmitKey = 'enter' | 'mod-enter';

export interface ComposerKey {
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/** Whether a key sends the message. Ask `isImeComposing` of `@monok-ui/dom` first: Enter also picks a word there. */
export function isSubmitKey(event: ComposerKey, submitKey: SubmitKey = 'enter'): boolean {
  if (event.key !== 'Enter' || event.shiftKey || event.altKey) return false;
  const mod = event.ctrlKey || event.metaKey;
  return submitKey === 'mod-enter' ? mod : true;
}

export interface ComposerState {
  text: string;
  attachments: number;
  /** An answer is being written. */
  busy: boolean;
  disabled: boolean;
}

/** What the button of the composer does: it stops an answer while there is one. */
export function composerAction(state: ComposerState, canStop: boolean): { type: 'send' | 'stop'; enabled: boolean } {
  if (state.busy) return { type: 'stop', enabled: canStop && !state.disabled };
  return { type: 'send', enabled: !state.disabled && (state.text.trim().length > 0 || state.attachments > 0) };
}

/** The answer next to the one shown, or null at either end. Counts from 0. */
export function stepBranch(index: number, count: number, step: 1 | -1): number | null {
  const next = index + step;
  return Number.isInteger(next) && next >= 0 && next < count ? next : null;
}
