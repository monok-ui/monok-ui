export type MpOverlayDismissReason = 'backdrop' | 'hardware-back' | 'gesture' | 'programmatic';

export interface MpOverlayEntry {
  id: string;
  presentationId: number;
  allowInteractiveDismiss: boolean;
  zIndex: number;
  onRequestClose: (reason: MpOverlayDismissReason, presentationId: number) => void;
  onWillDismiss?: (presentationId: number) => void;
  onDidDismiss?: (presentationId: number) => void;
}

export interface MpOverlayHostSnapshot {
  /** Whether the single WeChat `<page-container>` slot should be shown. */
  showPageContainer: boolean;
  /** The single currently active overlay rendered inside `<page-container>`. */
  activeOverlayId: string | null;
  activePresentationId: number | null;
  stackDepth: number;
  /** Maps directly to `<page-container :overlay="true" :close-on-slide-down="allowClose" />`. */
  allowInteractiveDismiss: boolean;
}

/**
 * Single page-level OverlayHost controller for WeChat Mini-Program & uni-app.
 * Respects WeChat's hard platform constraint: at most ONE `<page-container>` per page.
 * Multiple concurrent sheets/dialogs queue in LIFO order behind the single host slot.
 */
export function createMpOverlayHost() {
  let stack: MpOverlayEntry[] = [];
  let seq = 0;
  const listeners = new Set<(snap: MpOverlayHostSnapshot) => void>();

  const getSnapshot = (): MpOverlayHostSnapshot => {
    const top = stack[stack.length - 1];
    return {
      showPageContainer: Boolean(top),
      activeOverlayId: top?.id ?? null,
      activePresentationId: top?.presentationId ?? null,
      stackDepth: stack.length,
      allowInteractiveDismiss: top?.allowInteractiveDismiss ?? true,
    };
  };

  const notify = () => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  return {
    getSnapshot,
    subscribe(listener: (snap: MpOverlayHostSnapshot) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    present(input: Omit<MpOverlayEntry, 'presentationId' | 'zIndex'> & { zIndex?: number }): number {
      seq += 1;
      const presentationId = seq;
      const entry: MpOverlayEntry = {
        ...input,
        presentationId,
        zIndex: input.zIndex ?? 100 + stack.length,
      };
      // Replace any duplicate overlay id to keep stack clean
      stack = [...stack.filter((item) => item.id !== input.id), entry];
      notify();
      return presentationId;
    },
    /**
     * Triggered by WeChat `<page-container>` `@beforeleave` or backdrop tap.
     * Never forcibly pops the stack when `allowInteractiveDismiss === false`;
     * JS owner must call `approveDismiss(presentationId)` explicitly.
     */
    handleLeaveAttempt(reason: MpOverlayDismissReason): boolean {
      const top = stack[stack.length - 1];
      if (!top) return true;
      top.onRequestClose(reason, top.presentationId);
      return top.allowInteractiveDismiss;
    },
    approveDismiss(presentationId: number): boolean {
      const idx = stack.findIndex((item) => item.presentationId === presentationId);
      if (idx < 0) return false;
      const target = stack[idx]!;
      target.onWillDismiss?.(target.presentationId);
      stack = stack.filter((item) => item.presentationId !== presentationId);
      notify();
      target.onDidDismiss?.(target.presentationId);
      return true;
    },
    dismissById(id: string): boolean {
      const target = stack.find((item) => item.id === id);
      if (!target) return false;
      return this.approveDismiss(target.presentationId);
    },
    clearAll(): void {
      if (stack.length === 0) return;
      const prev = stack;
      stack = [];
      notify();
      for (const item of prev) {
        item.onDidDismiss?.(item.presentationId);
      }
    },
  };
}
