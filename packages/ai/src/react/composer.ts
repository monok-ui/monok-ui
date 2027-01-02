'use client';

import { rejectionOf, type RejectedFile } from '@monok-ui/core/file-upload';
import { isImeComposing, syncMessageBarHeight } from '@monok-ui/dom';
import { useIsomorphicLayoutEffect } from '@monok-ui/adapters/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  type TextareaHTMLAttributes,
} from 'react';
import { composerAction, isSubmitKey, type SubmitKey } from '../composer.js';
import { dragsFiles, pastedFiles } from '../dom/files.js';

export type { RejectedFile };

export interface ComposerMessage {
  text: string;
  files: File[];
}

export interface ComposerOptions {
  /** The text, when controlled. */
  value?: string;
  /** The text at first. */
  defaultValue?: string;
  /** Called with the text when it changes. */
  onValueChange?: (text: string) => void;
  /** The attached files, when controlled. */
  files?: readonly File[];
  /** The attached files at first. */
  defaultFiles?: readonly File[];
  /** Called with all files when one is added or removed. */
  onFilesChange?: (files: File[]) => void;
  /** Gets the message. Text and files are cleared before. */
  onSend?: (message: ComposerMessage) => void;
  /** Stops the answer. Without it the button rests while `busy`. */
  onStop?: () => void;
  /** An answer is being written. The next message can be typed, but not sent. */
  busy?: boolean;
  /** Nothing can be typed, attached or sent. */
  disabled?: boolean;
  /** `enter` (default) sends with Enter, `mod-enter` with Ctrl or Command and Enter. */
  submitKey?: SubmitKey;
  /** Files can be chosen, dropped and pasted. */
  attachable?: boolean;
  /** Which files, as in `accept` of a file input: `image/*,.pdf`. */
  accept?: string;
  /** How many files a message can have. */
  maxFiles?: number;
  /** In bytes, for each file. */
  maxFileSize?: number;
  /** Gets the files that were turned away. The composer also says so itself. */
  onFilesReject?: (rejected: RejectedFile[]) => void;
  /** How many lines it grows to before it scrolls. */
  maxRows?: number;
}

/** A click this soon after the button changed was meant for what it was before. */
const SETTLE = 300;

function useValue<T>(given: T | undefined, initial: T, onChange: ((value: T) => void) | undefined): [T, RefObject<T>, (next: T) => void] {
  const [own, setOwn] = useState(initial);
  const value = given === undefined ? own : given;
  const current = useRef(value);
  const latest = useRef({ controlled: given !== undefined, onChange });
  useIsomorphicLayoutEffect(() => {
    current.current = value;
    latest.current = { controlled: given !== undefined, onChange };
  });
  const set = useCallback((next: T) => {
    if (!latest.current.controlled) {
      // Two changes in a row, such as two drops, both count.
      current.current = next;
      setOwn(next);
    }
    latest.current.onChange?.(next);
  }, []);
  return [value, current, set];
}

/** Makes a text area as high as its text, up to `maxRows` lines, also when its width changes. */
export function useAutoGrow(ref: RefObject<HTMLTextAreaElement | null>, text: string, maxRows: number): void {
  useIsomorphicLayoutEffect(() => {
    if (ref.current) syncMessageBarHeight(ref.current, maxRows);
  }, [ref, text, maxRows]);
  useEffect(() => {
    const field = ref.current;
    if (!field || typeof ResizeObserver === 'undefined') return;
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth === width) return;
      width = field.clientWidth;
      syncMessageBarHeight(field, maxRows);
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [ref, maxRows]);
}

export interface ComposerHandle {
  text: string;
  files: readonly File[];
  /** Files are held over it that it takes. */
  dragging: boolean;
  /** Files turned away last, until something changes. */
  rejected: readonly RejectedFile[];
  action: { type: 'send' | 'stop'; enabled: boolean };
  inputRef: RefObject<HTMLTextAreaElement | null>;
  inputProps: TextareaHTMLAttributes<HTMLTextAreaElement>;
  /** For the element that files can be dropped on. */
  dropProps: Record<'onDragEnter' | 'onDragOver' | 'onDragLeave' | 'onDrop', (event: DragEvent<HTMLElement>) => void>;
  /** For a hidden file input. */
  pickerRef: RefObject<HTMLInputElement | null>;
  pickerProps: InputHTMLAttributes<HTMLInputElement>;
  openPicker: () => void;
  removeFile: (index: number) => void;
  /** For the button that sends and stops. */
  press: (event: MouseEvent) => void;
}

/** Everything a composer does apart from its look. */
export function useComposer(options: ComposerOptions): ComposerHandle {
  const { busy = false, disabled = false, submitKey = 'enter', attachable = false, accept, maxFiles, maxFileSize, onSend, onStop, onFilesReject, maxRows = 8 } = options;
  const [text, textNow, setText] = useValue(options.value, options.defaultValue ?? '', options.onValueChange);
  const [files, filesNow, setFiles] = useValue<readonly File[]>(options.files, options.defaultFiles ?? [], (next) => options.onFilesChange?.([...next]));
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState<readonly RejectedFile[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const canAttach = attachable && !disabled;
  const action = composerAction({ text, attachments: files.length, busy, disabled }, Boolean(onStop));

  useAutoGrow(inputRef, text, maxRows);

  const wasBusy = useRef(busy);
  const switchedAt = useRef(-SETTLE);
  useEffect(() => {
    if (wasBusy.current === busy) return;
    wasBusy.current = busy;
    switchedAt.current = performance.now();
  }, [busy]);

  const add = (incoming: readonly File[]) => {
    if (!canAttach || incoming.length === 0) return;
    const rules = { accept: accept?.split(','), maxFiles, maxSizeBytes: maxFileSize };
    const next = [...filesNow.current];
    const away: RejectedFile[] = [];
    for (const file of incoming) {
      const reason = rejectionOf(file, next.length, rules);
      if (reason) away.push({ name: file.name, reason });
      else next.push(file);
    }
    if (next.length > filesNow.current.length) setFiles(next);
    setRejected(away);
    if (away.length > 0) onFilesReject?.(away);
  };

  const send = () => {
    const now = { text: textNow.current, attachments: filesNow.current.length, busy, disabled };
    const next = composerAction(now, false);
    if (next.type !== 'send' || !next.enabled) return;
    // Empty lines around a message go, but the first line keeps its indent.
    const message = { text: now.text.replace(/^(?:[^\S\n]*\n)+/, '').trimEnd(), files: [...filesNow.current] };
    setText('');
    if (message.files.length > 0) setFiles([]);
    setRejected([]);
    onSend?.(message);
  };

  return {
    text,
    files,
    dragging: over && canAttach,
    rejected,
    action,
    inputRef,
    inputProps: {
      value: text,
      rows: 1,
      disabled,
      enterKeyHint: submitKey === 'enter' ? 'send' : 'enter',
      onChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
        setText(event.target.value);
        setRejected((before) => (before.length ? [] : before));
      },
      onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.defaultPrevented || isImeComposing(event)) return;
        if (isSubmitKey(event, submitKey)) {
          event.preventDefault();
          if (!event.repeat) send();
        } else if (event.key === 'Escape' && busy && onStop) {
          // Used up here, so that a dialog around it stays open.
          event.preventDefault();
          onStop();
        }
      },
      onPaste: (event: ClipboardEvent<HTMLTextAreaElement>) => {
        const pasted = canAttach ? pastedFiles(event.clipboardData) : [];
        if (pasted.length === 0) return;
        event.preventDefault();
        add(pasted);
      },
    },
    dropProps: {
      onDragEnter: (event) => hover(event),
      onDragOver: (event) => hover(event),
      onDragLeave: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      },
      onDrop: (event) => {
        setOver(false);
        if (!dragsFiles(event.dataTransfer)) return;
        // Otherwise the browser leaves the page to show the file.
        event.preventDefault();
        add(Array.from(event.dataTransfer.files));
      },
    },
    pickerRef,
    pickerProps: {
      type: 'file',
      hidden: true,
      tabIndex: -1,
      accept,
      multiple: maxFiles !== 1,
      disabled: !canAttach,
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        add(Array.from(event.target.files ?? []));
        // The same file can be chosen again after it was removed.
        event.target.value = '';
        inputRef.current?.focus();
      },
    },
    openPicker: () => pickerRef.current?.click(),
    removeFile: (index) => {
      setFiles(filesNow.current.filter((_, at) => at !== index));
      setRejected([]);
      // The button that was pressed is gone.
      inputRef.current?.focus();
    },
    press: (event) => {
      if (performance.now() - switchedAt.current < SETTLE) return;
      if (busy) {
        if (action.enabled) onStop?.();
        return;
      }
      send();
      // With a finger this would bring the keyboard back over the answer.
      if ((event.nativeEvent as PointerEvent).pointerType !== 'touch') inputRef.current?.focus();
    },
  };

  function hover(event: DragEvent<HTMLElement>): void {
    if (!dragsFiles(event.dataTransfer)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = canAttach ? 'copy' : 'none';
    setOver(true);
  }
}

export interface MessageEditorOptions {
  /** The message before it is changed. */
  text: string;
  submitKey?: SubmitKey;
  maxRows?: number;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}

/** Editing a message that was sent. Render it only while editing: it starts with `text` and the cursor at its end. */
export function useMessageEditor({ text: initial, submitKey = 'enter', maxRows = 12, onSubmit, onCancel }: MessageEditorOptions) {
  const [text, setText] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSubmit = text.trim().length > 0;
  useAutoGrow(ref, text, maxRows);
  useEffect(() => {
    const field = ref.current;
    field?.focus({ preventScroll: true });
    field?.setSelectionRange(field.value.length, field.value.length);
  }, []);
  const submit = () => {
    if (canSubmit) onSubmit(text.trimEnd());
  };
  return {
    text,
    canSubmit,
    submit,
    ref,
    inputProps: {
      value: text,
      rows: 1,
      onChange: (event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value),
      onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.defaultPrevented || isImeComposing(event)) return;
        if (isSubmitKey(event, submitKey)) {
          event.preventDefault();
          if (!event.repeat) submit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          onCancel();
        }
      },
    } satisfies TextareaHTMLAttributes<HTMLTextAreaElement>,
  };
}

/** An address to show a picture that was chosen, and undefined for other files. */
export function useFilePreview(file: File | undefined): string | undefined {
  const [shown, setShown] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => {
    if (!file?.type.startsWith('image/') || typeof URL.createObjectURL !== 'function') return;
    const url = URL.createObjectURL(file);
    setShown({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return shown && shown.file === file ? shown.url : undefined;
}
