/**
 * Zero-DOM ES2022 platform-aware `<kbd>` shortcut keycap formatter.
 * Renders `Mod` as `⌘` on Apple platforms and `Ctrl` elsewhere, with clean ARIA labels.
 */

export type KbdPlatform = 'mac' | 'win' | 'linux';

export interface FormattedKbdChord {
  readonly tokens: readonly string[];
  readonly displayText: string;
  readonly ariaLabel: string;
}

const APPLE_SYMBOLS: Record<string, { display: string; label: string }> = {
  mod: { display: '⌘', label: 'Command' },
  meta: { display: '⌘', label: 'Command' },
  cmd: { display: '⌘', label: 'Command' },
  ctrl: { display: '⌃', label: 'Control' },
  control: { display: '⌃', label: 'Control' },
  alt: { display: '⌥', label: 'Option' },
  option: { display: '⌥', label: 'Option' },
  shift: { display: '⇧', label: 'Shift' },
  enter: { display: '↵', label: 'Enter' },
  esc: { display: 'Esc', label: 'Escape' },
  escape: { display: 'Esc', label: 'Escape' },
};

const OTHER_SYMBOLS: Record<string, { display: string; label: string }> = {
  mod: { display: 'Ctrl', label: 'Control' },
  meta: { display: 'Super', label: 'Super' },
  cmd: { display: 'Ctrl', label: 'Control' },
  ctrl: { display: 'Ctrl', label: 'Control' },
  control: { display: 'Ctrl', label: 'Control' },
  alt: { display: 'Alt', label: 'Alt' },
  option: { display: 'Alt', label: 'Alt' },
  shift: { display: 'Shift', label: 'Shift' },
  enter: { display: 'Enter', label: 'Enter' },
  esc: { display: 'Esc', label: 'Escape' },
  escape: { display: 'Esc', label: 'Escape' },
};

export function formatKbdChord(
  chord: string,
  platform: KbdPlatform = 'mac',
): FormattedKbdChord {
  const table = platform === 'mac' ? APPLE_SYMBOLS : OTHER_SYMBOLS;
  const rawParts = chord
    .split('+')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  const tokens: string[] = [];
  const labels: string[] = [];

  for (const part of rawParts) {
    const mapped = table[part.toLowerCase()];
    if (mapped) {
      tokens.push(mapped.display);
      labels.push(mapped.label);
    } else {
      const display = part.length === 1 ? part.toUpperCase() : part;
      tokens.push(display);
      labels.push(display);
    }
  }

  return {
    tokens,
    displayText: platform === 'mac' ? tokens.join('') : tokens.join('+'),
    ariaLabel: labels.join(' + '),
  };
}
