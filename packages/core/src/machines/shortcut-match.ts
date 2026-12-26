/**
 * Zero-DOM ES2022 cross-platform keyboard chord normalizer & matcher expanding `Mod`
 * to `Meta` on macOS/iOS vs `Control` on Windows/Linux.
 */

export interface KeyChordEvent {
  readonly key: string;
  readonly metaKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
}

export interface ParsedChord {
  readonly mod: boolean;
  readonly ctrl: boolean;
  readonly meta: boolean;
  readonly shift: boolean;
  readonly alt: boolean;
  readonly key: string;
}

export function parseChord(raw: string): ParsedChord | null {
  const parts = raw
    .split('+')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (parts.length === 0) return null;

  let mod = false;
  let ctrl = false;
  let meta = false;
  let shift = false;
  let alt = false;
  let key = '';

  for (const part of parts) {
    const low = part.toLowerCase();
    if (low === 'mod') mod = true;
    else if (low === 'ctrl' || low === 'control') ctrl = true;
    else if (low === 'meta' || low === 'cmd' || low === 'command') meta = true;
    else if (low === 'shift') shift = true;
    else if (low === 'alt' || low === 'option') alt = true;
    else key = low;
  }
  if (!key) return null;
  return { mod, ctrl, meta, shift, alt, key };
}

export function matchesChord(
  rawChord: string,
  event: KeyChordEvent,
  isMac = true
): boolean {
  const parsed = parseChord(rawChord);
  if (!parsed) return false;
  const needMeta = parsed.meta || (parsed.mod && isMac);
  const needCtrl = parsed.ctrl || (parsed.mod && !isMac);
  return (
    Boolean(event.metaKey) === needMeta &&
    Boolean(event.ctrlKey) === needCtrl &&
    Boolean(event.shiftKey) === parsed.shift &&
    Boolean(event.altKey) === parsed.alt &&
    event.key.toLowerCase() === parsed.key
  );
}

export function formatChordDisplay(rawChord: string, isMac = true): string {
  const parsed = parseChord(rawChord);
  if (!parsed) return '';
  const tokens: string[] = [];
  if (parsed.ctrl || (parsed.mod && !isMac)) tokens.push(isMac ? '⌃' : 'Ctrl');
  if (parsed.alt) tokens.push(isMac ? '⌥' : 'Alt');
  if (parsed.shift) tokens.push(isMac ? '⇧' : 'Shift');
  if (parsed.meta || (parsed.mod && isMac)) tokens.push(isMac ? '⌘' : 'Win');
  tokens.push(parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key);
  return tokens.join(isMac ? '' : '+');
}
