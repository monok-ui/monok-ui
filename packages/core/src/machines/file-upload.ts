import { createStoreMachine, type Machine } from '../kernel.js';

export interface FileDescriptor {
  id: string;
  name: string;
  size: number;
  type: string;
}

export interface RejectedFile {
  name: string;
  reason: 'type' | 'size' | 'count';
}

/**
 * Pure zero-DOM Behavior Contract `@monok/file-upload@1`
 * (React Aria DropZone + FileTrigger validation pattern).
 */
export interface FileUploadProps {
  accept?: string[];
  maxSizeBytes?: number;
  maxFiles?: number;
  disabled?: boolean;
  onFilesChange?: (files: FileDescriptor[]) => void;
  onReject?: (rejected: RejectedFile[]) => void;
}

interface FileUploadInternalState {
  files: FileDescriptor[];
  dragging: boolean;
}

export interface FileUploadSnapshot {
  files: FileDescriptor[];
  dragging: boolean;
  disabled: boolean;
  canAddMore: boolean;
}

export type FileUploadEvent =
  | { type: 'DRAG_ENTER' }
  | { type: 'DRAG_LEAVE' }
  | { type: 'ADD_FILES'; files: FileDescriptor[] }
  | { type: 'REMOVE_FILE'; id: string }
  | { type: 'CLEAR' };

export type FileUploadMachine = Machine<FileUploadSnapshot, FileUploadEvent, FileUploadProps>;

function matchesAccept(file: Omit<FileDescriptor, 'id'>, accept: string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true;
  const nameLower = file.name.toLowerCase();
  const typeLower = file.type.toLowerCase();
  return accept.some((patternRaw) => {
    const pattern = patternRaw.trim().toLowerCase();
    if (!pattern) return true;
    if (pattern.startsWith('.')) return nameLower.endsWith(pattern);
    if (pattern.endsWith('/*')) {
      return typeLower.startsWith(pattern.slice(0, -1));
    }
    return typeLower === pattern;
  });
}

/** Why a file is turned away, or null when it is welcome. `count` is how many there are already. */
export function rejectionOf(
  file: Omit<FileDescriptor, 'id'>,
  count: number,
  rules: Pick<FileUploadProps, 'accept' | 'maxSizeBytes' | 'maxFiles'>
): RejectedFile['reason'] | null {
  if (!matchesAccept(file, rules.accept)) return 'type';
  if (!Number.isFinite(file.size) || file.size < 0) return 'size';
  if (rules.maxSizeBytes !== undefined && file.size > rules.maxSizeBytes) return 'size';
  if (rules.maxFiles !== undefined && count >= rules.maxFiles) return 'count';
  return null;
}

export function createFileUploadMachine(initialProps: FileUploadProps = {}): FileUploadMachine {
  const project = (internal: FileUploadInternalState, props: FileUploadProps): FileUploadSnapshot => ({
    files: internal.files,
    dragging: internal.dragging,
    disabled: Boolean(props.disabled),
    canAddMore:
      !props.disabled && (props.maxFiles === undefined || internal.files.length < props.maxFiles),
  });

  return createStoreMachine<
    FileUploadInternalState,
    FileUploadEvent,
    FileUploadProps,
    FileUploadSnapshot
  >({
    initialProps,
    initialState: { files: [], dragging: false },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled && event.type !== 'DRAG_LEAVE') return state;

      switch (event.type) {
        case 'DRAG_ENTER':
          return state.dragging ? state : { ...state, dragging: true };
        case 'DRAG_LEAVE':
          return state.dragging ? { ...state, dragging: false } : state;
        case 'ADD_FILES': {
          const accepted: FileDescriptor[] = [];
          const rejected: RejectedFile[] = [];
          let count = state.files.length;

          const existingIds = new Set(state.files.map((f) => f.id));

          for (const file of event.files) {
            if (existingIds.has(file.id)) continue;
            const reason = rejectionOf(file, count, props);
            if (reason) {
              rejected.push({ name: file.name, reason });
              continue;
            }
            existingIds.add(file.id);
            accepted.push(file);
            count++;
          }

          const nextFiles = [...state.files, ...accepted];
          if (accepted.length > 0) effects.defer(() => props.onFilesChange?.(nextFiles));
          // Comes last, because a change clears the message about files turned away before.
          if (rejected.length > 0) effects.defer(() => props.onReject?.(rejected));
          if (accepted.length === 0) {
            return state.dragging ? { ...state, dragging: false } : state;
          }
          return { files: nextFiles, dragging: false };
        }
        case 'REMOVE_FILE': {
          const nextFiles = state.files.filter((f) => f.id !== event.id);
          if (nextFiles.length === state.files.length) return state;
          effects.defer(() => props.onFilesChange?.(nextFiles));
          return { ...state, files: nextFiles };
        }
        case 'CLEAR': {
          if (state.files.length === 0 && !state.dragging) return state;
          effects.defer(() => props.onFilesChange?.([]));
          return { files: [], dragging: false };
        }
        default:
          return state;
      }
    },
  });
}
