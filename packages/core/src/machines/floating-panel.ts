import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM ES2022 FloatingPanel state machine benchmarked against Ark UI `FloatingPanel`.
 * Manages bounds-clamped drag/resize geometry, minimize/maximize/restore stages, and finite guards.
 */

export type FloatingPanelStage = 'default' | 'minimized' | 'maximized';

export interface PanelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingPanelProps {
  defaultOpen?: boolean;
  defaultRect?: Partial<PanelRect>;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  viewportWidth?: number;
  viewportHeight?: number;
  onStageChange?: (stage: FloatingPanelStage) => void;
  onOpenChange?: (open: boolean) => void;
}

export interface FloatingPanelSnapshot {
  open: boolean;
  stage: FloatingPanelStage;
  rect: PanelRect;
  canRestore: boolean;
}

export type FloatingPanelEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'MOVE_BY'; dx: number; dy: number }
  | { type: 'MOVE_TO'; x: number; y: number }
  | { type: 'RESIZE_BY'; dw: number; dh: number }
  | { type: 'MINIMIZE' }
  | { type: 'MAXIMIZE' }
  | { type: 'RESTORE' };

export type FloatingPanelMachine = Machine<
  FloatingPanelSnapshot,
  FloatingPanelEvent,
  FloatingPanelProps
>;

interface FloatingPanelInternalState {
  open: boolean;
  stage: FloatingPanelStage;
  rect: PanelRect;
  restoreRect: PanelRect | null;
}

function finiteOr(raw: number | undefined, fallback: number): number {
  return raw !== undefined && Number.isFinite(raw) ? raw : fallback;
}

function clampRect(rect: PanelRect, props: FloatingPanelProps): PanelRect {
  const minW = Math.max(80, finiteOr(props.minWidth, 240));
  const minH = Math.max(48, finiteOr(props.minHeight, 140));
  const maxW = Math.max(minW, finiteOr(props.maxWidth, finiteOr(props.viewportWidth, 4096)));
  const maxH = Math.max(minH, finiteOr(props.maxHeight, finiteOr(props.viewportHeight, 4096)));
  const width = Math.min(maxW, Math.max(minW, finiteOr(rect.width, 360)));
  const height = Math.min(maxH, Math.max(minH, finiteOr(rect.height, 260)));

  const vpW = props.viewportWidth !== undefined && Number.isFinite(props.viewportWidth)
    ? Math.max(width, props.viewportWidth)
    : null;
  const vpH = props.viewportHeight !== undefined && Number.isFinite(props.viewportHeight)
    ? Math.max(height, props.viewportHeight)
    : null;

  const rawX = finiteOr(rect.x, 40);
  const rawY = finiteOr(rect.y, 40);
  const x = vpW !== null ? Math.min(vpW - width, Math.max(0, rawX)) : rawX;
  const y = vpH !== null ? Math.min(vpH - height, Math.max(0, rawY)) : rawY;
  return { x, y, width, height };
}

export function createFloatingPanelMachine(
  initialProps: FloatingPanelProps = {}
): FloatingPanelMachine {
  const initialRect = clampRect(
    {
      x: finiteOr(initialProps.defaultRect?.x, 40),
      y: finiteOr(initialProps.defaultRect?.y, 40),
      width: finiteOr(initialProps.defaultRect?.width, 360),
      height: finiteOr(initialProps.defaultRect?.height, 260),
    },
    initialProps
  );

  return createStoreMachine<
    FloatingPanelInternalState,
    FloatingPanelEvent,
    FloatingPanelProps,
    FloatingPanelSnapshot
  >({
    initialProps,
    initialState: {
      open: initialProps.defaultOpen ?? true,
      stage: 'default',
      rect: initialRect,
      restoreRect: null,
    },
    projectSnapshot(state) {
      return {
        open: state.open,
        stage: state.stage,
        rect: state.rect,
        canRestore: state.stage !== 'default' && state.restoreRect !== null,
      };
    },
    reduce(state, event, props, effects) {
      switch (event.type) {
        case 'OPEN':
          if (state.open) return state;
          effects.defer(() => props.onOpenChange?.(true));
          return { ...state, open: true };
        case 'CLOSE':
          if (!state.open) return state;
          effects.defer(() => props.onOpenChange?.(false));
          return { ...state, open: false };
        case 'MOVE_BY': {
          if (state.stage === 'maximized') return state;
          if (!Number.isFinite(event.dx) || !Number.isFinite(event.dy)) return state;
          const rect = clampRect(
            { ...state.rect, x: state.rect.x + event.dx, y: state.rect.y + event.dy },
            props
          );
          return { ...state, rect };
        }
        case 'MOVE_TO': {
          if (state.stage === 'maximized') return state;
          if (!Number.isFinite(event.x) || !Number.isFinite(event.y)) return state;
          return { ...state, rect: clampRect({ ...state.rect, x: event.x, y: event.y }, props) };
        }
        case 'RESIZE_BY': {
          if (state.stage !== 'default') return state;
          if (!Number.isFinite(event.dw) || !Number.isFinite(event.dh)) return state;
          const rect = clampRect(
            { ...state.rect, width: state.rect.width + event.dw, height: state.rect.height + event.dh },
            props
          );
          return { ...state, rect };
        }
        case 'MINIMIZE': {
          if (state.stage === 'minimized') return state;
          const saved = state.stage === 'default' ? state.rect : state.restoreRect;
          effects.defer(() => props.onStageChange?.('minimized'));
          return { ...state, stage: 'minimized', restoreRect: saved };
        }
        case 'MAXIMIZE': {
          if (state.stage === 'maximized') return state;
          const saved = state.stage === 'default' ? state.rect : state.restoreRect;
          const nextRect: PanelRect = {
            x: 0,
            y: 0,
            width: Math.max(80, finiteOr(props.viewportWidth, state.rect.width)),
            height: Math.max(48, finiteOr(props.viewportHeight, state.rect.height)),
          };
          effects.defer(() => props.onStageChange?.('maximized'));
          return { ...state, stage: 'maximized', rect: nextRect, restoreRect: saved };
        }
        case 'RESTORE': {
          if (state.stage === 'default') return state;
          const restored = clampRect(state.restoreRect ?? state.rect, props);
          effects.defer(() => props.onStageChange?.('default'));
          return { ...state, stage: 'default', rect: restored, restoreRect: null };
        }
      }
    },
  });
}
