import { createStoreMachine, type Machine } from '../kernel.js';

export interface DropZoneFileMeta {
  name: string;
  type: string;
  size: number;
}

export interface DropZoneProps {
  accept?: readonly string[];
  maxFileSizeBytes?: number;
  multiple?: boolean;
  disabled?: boolean;
  onDropAccepted?: (files: DropZoneFileMeta[]) => void;
  onDropRejected?: (rejected: Array<{ file: DropZoneFileMeta; reason: 'type' | 'size' | 'limit' | 'disabled' }>) => void;
}

export interface DropZoneSnapshot {
  isDragging: boolean;
  dragDepth: number;
  acceptedCount: number;
  rejectedCount: number;
  disabled: boolean;
}

export type DropZoneEvent =
  | { type: 'DRAG_ENTER' }
  | { type: 'DRAG_LEAVE' }
  | { type: 'DRAG_RESET' }
  | { type: 'DROP'; files: readonly DropZoneFileMeta[] };

export type DropZoneMachine = Machine<DropZoneSnapshot, DropZoneEvent, DropZoneProps>;

function matchesAccept(file: DropZoneFileMeta, accept: readonly string[]): boolean {
  if (accept.length === 0) return true;
  const mime = file.type.trim().toLowerCase();
  const name = file.name.trim().toLowerCase();
  return accept.some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return mime.startsWith(rule.slice(0, -1));
    return mime === rule;
  });
}

/**
 * Pure zero-DOM React Aria / Ark UI `DropZone` FSM.
 * Uses a nested `dragDepth` counter to eliminate child-element `dragleave` flicker,
 * and rejects non-finite/negative file sizes, disallowed MIME/extensions, and excess drops.
 */
export function createDropZoneMachine(initialProps: DropZoneProps = {}): DropZoneMachine {
  const project = (
    state: { dragDepth: number; acceptedCount: number; rejectedCount: number },
    props: DropZoneProps
  ): DropZoneSnapshot => {
    const disabled = Boolean(props.disabled);
    return {
      isDragging: !disabled && state.dragDepth > 0,
      dragDepth: disabled ? 0 : state.dragDepth,
      acceptedCount: state.acceptedCount,
      rejectedCount: state.rejectedCount,
      disabled,
    };
  };

  return createStoreMachine<
    { dragDepth: number; acceptedCount: number; rejectedCount: number },
    DropZoneEvent,
    DropZoneProps,
    DropZoneSnapshot
  >({
    initialProps,
    initialState: { dragDepth: 0, acceptedCount: 0, rejectedCount: 0 },
    projectSnapshot: project,
    reduce(state, event, props, effects) {
      if (props.disabled) {
        if (event.type === 'DROP' && event.files.length > 0) {
          effects.defer(() =>
            props.onDropRejected?.(
              event.files.map((file) => ({ file, reason: 'disabled' as const }))
            )
          );
        }
        return state.dragDepth === 0 ? state : { ...state, dragDepth: 0 };
      }

      if (event.type === 'DRAG_ENTER') {
        return { ...state, dragDepth: state.dragDepth + 1 };
      }

      if (event.type === 'DRAG_LEAVE') {
        return { ...state, dragDepth: Math.max(0, state.dragDepth - 1) };
      }

      if (event.type === 'DRAG_RESET') {
        return state.dragDepth === 0 ? state : { ...state, dragDepth: 0 };
      }

      if (event.type === 'DROP') {
        const accept = props.accept ?? [];
        const maxSize =
          props.maxFileSizeBytes !== undefined && Number.isFinite(props.maxFileSizeBytes) && props.maxFileSizeBytes > 0
            ? props.maxFileSizeBytes
            : Number.POSITIVE_INFINITY;
        const multiple = props.multiple ?? true;

        const accepted: DropZoneFileMeta[] = [];
        const rejected: Array<{ file: DropZoneFileMeta; reason: 'type' | 'size' | 'limit' | 'disabled' }> = [];

        for (const file of event.files) {
          if (!Number.isFinite(file.size) || file.size < 0 || file.size > maxSize) {
            rejected.push({ file, reason: 'size' });
            continue;
          }
          if (!matchesAccept(file, accept)) {
            rejected.push({ file, reason: 'type' });
            continue;
          }
          if (!multiple && accepted.length >= 1) {
            rejected.push({ file, reason: 'limit' });
            continue;
          }
          accepted.push(file);
        }

        if (accepted.length > 0) {
          effects.defer(() => props.onDropAccepted?.(accepted));
        }
        if (rejected.length > 0) {
          effects.defer(() => props.onDropRejected?.(rejected));
        }
        return {
          dragDepth: 0,
          acceptedCount: accepted.length,
          rejectedCount: rejected.length,
        };
      }

      return state;
    },
  });
}
