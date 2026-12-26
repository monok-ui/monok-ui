import { createStoreMachine, type Machine } from '../kernel.js';

/**
 * Zero-DOM responsive overlay presentation mode switcher (`drawer | dialog`).
 * Mirrors Vaul / Base UI responsive sheets while strictly preserving `open`, `modal`,
 * controlled dismissal semantics, and `reducedMotion` across viewport resizes.
 */
export type OverlayPresentationMode = 'drawer' | 'dialog';
export type OverlayModality = 'modal' | 'trap-focus' | 'non-modal';

export interface DrawerModeProps {
  open?: boolean;
  viewportWidth?: number;
  breakpointPx?: number;
  modality?: OverlayModality;
  reducedMotion?: boolean;
  onRequestClose?: () => void;
}

export interface DrawerModeState {
  open: boolean;
}

export type DrawerModeEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'REQUEST_DISMISS' };

export interface DrawerModeSnapshot {
  open: boolean;
  presentation: OverlayPresentationMode;
  modality: OverlayModality;
  locksScroll: boolean;
  trapsFocus: boolean;
  rendersBackdrop: boolean;
  reducedMotion: boolean;
  animationMode: 'immediate' | 'animated';
}

export type DrawerModeMachine = Machine<DrawerModeSnapshot, DrawerModeEvent, DrawerModeProps>;

export function createDrawerModeMachine(initialProps: DrawerModeProps = {}): DrawerModeMachine {
  return createStoreMachine<DrawerModeState, DrawerModeEvent, DrawerModeProps, DrawerModeSnapshot>({
    initialState: { open: Boolean(initialProps.open) },
    initialProps,
    reduce(state, event, props, effects) {
      if (event.type === 'OPEN') {
        return props.open !== undefined ? state : { open: true };
      }
      if (event.type === 'CLOSE') {
        return props.open !== undefined ? state : { open: false };
      }
      if (event.type === 'REQUEST_DISMISS') {
        effects.defer(() => props.onRequestClose?.());
        return state;
      }
      return state;
    },
    projectSnapshot(state, props) {
      const open = props.open ?? state.open;
      const bp = typeof props.breakpointPx === 'number' && Number.isFinite(props.breakpointPx) ? props.breakpointPx : 768;
      const vw = typeof props.viewportWidth === 'number' && Number.isFinite(props.viewportWidth) ? props.viewportWidth : 1024;
      const presentation: OverlayPresentationMode = vw < bp ? 'drawer' : 'dialog';
      const modality: OverlayModality =
        props.modality === 'trap-focus' || props.modality === 'non-modal' ? props.modality : 'modal';
      const reducedMotion = Boolean(props.reducedMotion);
      return {
        open,
        presentation,
        modality,
        locksScroll: open && modality === 'modal',
        trapsFocus: open && modality !== 'non-modal',
        rendersBackdrop: open && modality === 'modal',
        reducedMotion,
        animationMode: reducedMotion ? 'immediate' : 'animated',
      };
    },
  });
}
