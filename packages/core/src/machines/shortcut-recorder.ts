import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 keyboard ShortcutRecorder FSM inspired by Mantine `use-hotkeys`
 * and desktop command-palette keybinding editors. Guards IME composition, ignores
 * bare modifiers, detects conflicts against reserved chords, and formats Mac vs Win/Linux labels.
 */

export interface ShortcutRecorderProps {
  defaultBinding?: string | null;
  binding?: string | null;
  reservedBindings?: readonly string[];
  platform?: 'mac' | 'other';
  disabled?: boolean;
  onBindingChange?: (binding: string | null) => void;
  onConflict?: (binding: string) => void;
}

export interface ShortcutRecorderSnapshot {
  recording: boolean;
  binding: string | null;
  displayLabel: string;
  conflict: string | null;
  disabled: boolean;
}

export type ShortcutRecorderEvent =
  | { type: 'START_RECORDING' }
  | { type: 'STOP_RECORDING' }
  | { type: 'CLEAR' }
  | {
      type: 'KEY_DOWN';
      key: string;
      ctrlKey?: boolean;
      metaKey?: boolean;
      shiftKey?: boolean;
      altKey?: boolean;
      isComposing?: boolean;
      keyCode?: number;
    };

export type ShortcutRecorderMachine = Machine<
  ShortcutRecorderSnapshot,
  ShortcutRecorderEvent,
  ShortcutRecorderProps
>;

interface ShortcutRecorderInternalState {
  recording: boolean;
  binding: string | null;
  conflict: string | null;
}

const MODIFIER_KEYS = new Set(['control', 'shift', 'alt', 'meta', 'os']);

export function normalizeShortcutBinding(input: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}): string | null {
  const rawKey = input.key.trim();
  if (!rawKey || MODIFIER_KEYS.has(rawKey.toLowerCase())) return null;

  const mods: string[] = [];
  if (input.metaKey || input.ctrlKey) mods.push('Mod');
  if (input.altKey) mods.push('Alt');
  if (input.shiftKey) mods.push('Shift');

  const keyLabel = rawKey.length === 1 ? rawKey.toUpperCase() : rawKey;
  return [...mods, keyLabel].join('+');
}

export function formatShortcutBinding(
  binding: string | null,
  platform: 'mac' | 'other' = 'other'
): string {
  if (!binding) return '';
  const parts = binding.split('+');
  if (platform === 'mac') {
    return parts
      .map((part) => {
        if (part === 'Mod') return '⌘';
        if (part === 'Shift') return '⇧';
        if (part === 'Alt') return '⌥';
        return part;
      })
      .join('');
  }
  return parts.map((part) => (part === 'Mod' ? 'Ctrl' : part)).join('+');
}

export function createShortcutRecorderMachine(
  initialProps: ShortcutRecorderProps = {}
): ShortcutRecorderMachine {
  return createStoreMachine<
    ShortcutRecorderInternalState,
    ShortcutRecorderEvent,
    ShortcutRecorderProps,
    ShortcutRecorderSnapshot
  >({
    initialProps,
    initialState: {
      recording: false,
      binding: initialProps.binding ?? initialProps.defaultBinding ?? null,
      conflict: null,
    },
    projectSnapshot(state, props) {
      const binding = props.binding !== undefined ? props.binding : state.binding;
      return {
        recording: state.recording,
        binding,
        displayLabel: formatShortcutBinding(binding, props.platform ?? 'other'),
        conflict: state.conflict,
        disabled: Boolean(props.disabled),
      };
    },
    reduce(state, event, props, effects) {
      if (props.disabled) return state;

      switch (event.type) {
        case 'START_RECORDING':
          return { ...state, recording: true, conflict: null };
        case 'STOP_RECORDING':
          return { ...state, recording: false };
        case 'CLEAR': {
          effects.defer(() => props.onBindingChange?.(null));
          return {
            recording: false,
            binding: props.binding !== undefined ? state.binding : null,
            conflict: null,
          };
        }
        case 'KEY_DOWN': {
          if (!state.recording) return state;
          if (event.isComposing || event.keyCode === 229) return state;
          const hasMod = Boolean(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey);
          if (!hasMod && event.key === 'Escape') {
            return { ...state, recording: false, conflict: null };
          }
          if (!hasMod && (event.key === 'Backspace' || event.key === 'Delete')) {
            effects.defer(() => props.onBindingChange?.(null));
            return {
              recording: false,
              binding: props.binding !== undefined ? state.binding : null,
              conflict: null,
            };
          }

          const chord = normalizeShortcutBinding(event);
          if (!chord) return state;

          const reserved = (props.reservedBindings ?? []).map((entry) => entry.toLowerCase());
          if (reserved.includes(chord.toLowerCase())) {
            effects.defer(() => props.onConflict?.(chord));
            return { ...state, conflict: chord };
          }

          effects.defer(() => props.onBindingChange?.(chord));
          return {
            recording: false,
            binding: props.binding !== undefined ? state.binding : chord,
            conflict: null,
          };
        }
      }
    },
  });
}
